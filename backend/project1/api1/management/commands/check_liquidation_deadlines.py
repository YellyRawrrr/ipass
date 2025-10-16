from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from api1.models import Liquidation, Notification
from api1.views import create_notification


class Command(BaseCommand):
    help = 'Check for liquidations approaching deadline and send notifications'

    def add_arguments(self, parser):
        parser.add_argument(
            '--days',
            type=int,
            default=30,
            help='Number of days before deadline to send notification (default: 30)'
        )

    def handle(self, *args, **options):
        days_before = options['days']
        today = timezone.now().date()
        deadline_threshold = today + timedelta(days=days_before)
        
        self.stdout.write(f"Checking for liquidations expiring in {days_before} days...")
        self.stdout.write(f"Looking for liquidations with deadline on or before {deadline_threshold}")
        
        # Find liquidations with deadlines approaching
        expiring_liquidations = Liquidation.objects.filter(
            liquidation_deadline__isnull=False,
            liquidation_deadline__date__lte=deadline_threshold,
            liquidation_deadline__date__gte=today,
            status__in=['Pending', 'Under Pre-Audit', 'Under Final Audit']
        )
        
        self.stdout.write(f"Found {expiring_liquidations.count()} liquidations with approaching deadlines")
        
        notifications_sent = 0
        
        for liquidation in expiring_liquidations:
            # Check if notification was already sent for this liquidation today
            existing_notification = Notification.objects.filter(
                travel_order=liquidation.travel_order,
                notification_type='liquidation_deadline_approaching',
                created_at__date=today
            ).exists()
            
            if existing_notification:
                self.stdout.write(f"Notification already sent today for liquidation {liquidation.id}")
                continue
            
            # Send notification to the employee who uploaded the liquidation
            if liquidation.uploaded_by:
                try:
                    # Calculate days remaining
                    days_remaining = (liquidation.liquidation_deadline.date() - today).days
                    
                    title = f"Liquidation Deadline Approaching - {days_remaining} days remaining"
                    message = f"Your liquidation for travel order {liquidation.travel_order.travel_order_number} has a deadline in {days_remaining} days. Please complete your liquidation before {liquidation.liquidation_deadline.strftime('%B %d, %Y')} to avoid expiration."
                    
                    # Create notification
                    create_notification(
                        user=liquidation.uploaded_by,
                        travel_order=liquidation.travel_order,
                        notification_type='liquidation_deadline_approaching',
                        title=title,
                        message=message
                    )
                    
                    self.stdout.write(f"✓ Notification sent to {liquidation.uploaded_by.username} for liquidation {liquidation.id} (deadline: {liquidation.liquidation_deadline.strftime('%Y-%m-%d')})")
                    notifications_sent += 1
                    
                except Exception as e:
                    self.stdout.write(f"✗ Error sending notification for liquidation {liquidation.id}: {str(e)}")
        
        self.stdout.write(f"Successfully sent {notifications_sent} notifications")
        self.stdout.write("Liquidation deadline check completed")
