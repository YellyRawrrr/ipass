import random
import string
from django.core.mail import send_mail
from django.conf import settings
from django.utils import timezone
from datetime import timedelta
from .models import EmailVerificationCode, CustomUser

def generate_verification_code():
    """Generate a 6-digit verification code"""
    return ''.join(random.choices(string.digits, k=6))

def send_verification_email(user, verification_type='password_change'):
    """Send verification code to user's email"""
    # Generate verification code
    code = generate_verification_code()
    
    # Create verification code record
    verification_code = EmailVerificationCode.objects.create(
        user=user,
        code=code,
        expires_at=timezone.now() + timedelta(minutes=10),  # Code expires in 10 minutes
        verification_type=verification_type
    )
    
    # Email content
    subject = "Email Verification Code"
    
    if verification_type == 'password_change':
        message = f"""
        Hello {user.first_name or user.username},
        
        You have successfully changed your password. To complete the process, please enter the verification code below:
        
        Verification Code: {code}
        """
    else:
        message = f"""
        Hello {user.first_name or user.username},
        
        Please enter the verification code below to verify your email:
        
        Verification Code: {code}
        """
    
    try:
        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL,
            [user.email],
            fail_silently=False,
        )
        return verification_code
    except Exception as e:
        print(f"Error sending email: {e}")
        # Don't delete the verification code, keep it for manual verification
        # verification_code.delete()  # Clean up if email fails
        return None

def verify_code(user, code, verification_type='password_change'):
    """Verify the provided code"""
    try:
        verification_code = EmailVerificationCode.objects.get(
            user=user,
            code=code,
            verification_type=verification_type,
            is_used=False
        )
        
        if verification_code.is_expired():
            return False, "Verification code has expired"
        
        # Mark as used
        verification_code.is_used = True
        verification_code.save()
        
        return True, "Verification successful"
    
    except EmailVerificationCode.DoesNotExist:
        return False, "Invalid verification code"


def send_notification_email(user, travel_order, notification_type, title, message):
    """Send email notification to user"""
    try:
        # Get user's full name
        user_name = user.get_full_name() or user.username
        
        # Email subject
        subject = f"NCIP Travel Management - {title}"
        
        # Create email body based on notification type
        email_body = create_notification_email_body(
            user_name, travel_order, notification_type, title, message
        )
        
        # Send email
        send_mail(
            subject,
            email_body,
            settings.DEFAULT_FROM_EMAIL,
            [user.email],
            fail_silently=False,
        )
        return True
    except Exception as e:
        print(f"Error sending notification email to {user.email}: {e}")
        return False


def create_notification_email_body(user_name, travel_order, notification_type, title, message):
    """Create formatted email body for notifications"""
    
    # Base email template
    base_template = f"""
Dear {user_name},

{message}

Travel Request Details:
- Destination: {travel_order.destination}
- Date of Official Travel(From): {travel_order.date_travel_from}
- Date of Official Travel(To): {travel_order.date_travel_to}

"""
    
    # Add action-specific content
    if notification_type == 'new_approval_needed':
        action_content = """
Action Required: Please log in to the NCIP Travel Management System to review and approve this travel request.
"""
    elif notification_type in ['travel_approved', 'travel_final_approved']:
        action_content = """
Status: Your travel request has been approved. You may now proceed with your travel plans.
"""
    elif notification_type in ['travel_rejected', 'liquidation_rejected', 'component_rejected']:
        action_content = """
Action Required: Please review the rejection details and take necessary action. You may resubmit your request if needed.
"""
    elif notification_type == 'travel_rejected_by_next_approver':
        action_content = """
Status: A travel request you previously approved has been rejected by a later approver. Please review the details.
"""
    elif notification_type in ['liquidation_approved', 'component_approved']:
        action_content = """
Status: Your liquidation has been approved and is ready for claim.
"""
    elif notification_type == 'liquidation_submitted':
        action_content = """
Status: Your liquidation has been submitted successfully and is under review.
"""
    elif notification_type == 'liquidation_needs_review':
        action_content = """
Action Required: Please log in to review the submitted liquidation documents.
"""
    elif notification_type == 'liquidation_deadline_approaching':
        action_content = """
Action Required: Please submit your liquidation documents before the deadline to avoid expiration.
"""
    else:
        action_content = """
Please log in to the NCIP Travel Management System for more details.
"""
    
    return base_template + action_content


def send_bulk_notification_emails(users, travel_order, notification_type, title, message):
    """Send email notifications to multiple users"""
    success_count = 0
    for user in users:
        if send_notification_email(user, travel_order, notification_type, title, message):
            success_count += 1
    return success_count
