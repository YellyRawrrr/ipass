# serializers.py
# Django REST Framework serializers for API data transformation
from rest_framework import serializers
from .models import TravelOrder, Signature, CustomUser, Itinerary, Fund, Transportation, EmployeePosition, Liquidation, EmployeeSignature, Notification, AfterTravelReport, CertificateOfTravel, AuditLog, Backup, Restore, Region, Province, City, Barangay
from django.contrib.auth.hashers import make_password

# --- LOCATION SERIALIZERS ---
class RegionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Region
        fields = ['id', 'name']

class ProvinceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Province
        fields = ['id', 'name', 'region']

class CitySerializer(serializers.ModelSerializer):
    class Meta:
        model = City
        fields = ['id', 'name', 'province', 'is_capital']

class BarangaySerializer(serializers.ModelSerializer):
    class Meta:
        model = Barangay
        fields = ['id', 'name', 'city']

class TransportationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transportation
        fields = ['id', 'means_of_transportation', 'is_archived']

class ItinerarySerializer(serializers.ModelSerializer):
    transportation = serializers.PrimaryKeyRelatedField(queryset=Transportation.objects.all(), allow_null=True)
    
    class Meta:
        model = Itinerary
        fields = '__all__'
        extra_kwargs = {
            'travel_order': {'required': False}
        }

class FundSerializer(serializers.ModelSerializer):
    class Meta:
        model = Fund
        fields = ['id', 'source_of_fund', 'is_archived']

class TravelOrderReportSerializer(serializers.ModelSerializer):
    employees = serializers.SerializerMethodField()
    prepared_by_name = serializers.SerializerMethodField()
    office = serializers.SerializerMethodField()

    class Meta:
        model = TravelOrder
        fields = [
            'id',
            'travel_order_number',
            'destination',
            'distance',
            'purpose',
            'date_travel_from',
            'date_travel_to',
            'official_station',
            'fund_cluster',
            'status',
            'submitted_at',
            'employees',
            'prepared_by_name',
            'office'
        ]

    def get_employees(self, obj):
        return [{'id': u.id, 'full_name': u.full_name} for u in obj.employees.all()]

    def get_prepared_by_name(self, obj):
        if obj.prepared_by:
            prefix_str = f"{obj.prepared_by.prefix} " if obj.prepared_by.prefix else ""
            return f"{prefix_str}{obj.prepared_by.first_name} {obj.prepared_by.last_name}"
        return "—"
    
    def get_office(self, obj):
        if obj.prepared_by and obj.prepared_by.employee_type:
            return obj.prepared_by.employee_type
        return None

class SignatureSerializer(serializers.ModelSerializer):
    signed_by_name = serializers.CharField(source="signed_by.full_name", read_only=True)
    position = serializers.CharField(source="signed_by.employee_position.position_name", read_only=True)
    signature_photo = serializers.SerializerMethodField()

    class Meta:
        model = Signature
        fields = ["id", "signed_by_name", "position", "signature_photo", "signed_at", "comment"]
    
    def get_signature_photo(self, obj):
        if obj.signature_photo:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.signature_photo.url)
            return obj.signature_photo.url
        return None


class EmployeeSignatureSerializer(serializers.ModelSerializer):
    signed_by_name = serializers.CharField(source="signed_by.full_name", read_only=True)
    position = serializers.CharField(source="signed_by.employee_position.position_name", read_only=True)
    signature_photo = serializers.SerializerMethodField()

    class Meta:
        model = EmployeeSignature
        fields = ["id", "signed_by_name", "position", "signature_photo", "signed_at"]
    
    def get_signature_photo(self, obj):
        if obj.signature_photo:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.signature_photo.url)
            return obj.signature_photo.url
        return None



class TravelOrderSerializer(serializers.ModelSerializer):
    """Main serializer for travel orders with nested relationships"""
    employees = serializers.PrimaryKeyRelatedField(many=True, queryset=CustomUser.objects.all())
    employee_names = serializers.SerializerMethodField()
    prepared_by = serializers.PrimaryKeyRelatedField(queryset=CustomUser.objects.all())
    itinerary = ItinerarySerializer(many=True)
    employee_position = serializers.PrimaryKeyRelatedField(queryset=EmployeePosition.objects.all(), allow_null=True, required=False)
    prepared_by_name = serializers.SerializerMethodField()
    prepared_by_position = serializers.SerializerMethodField()
    evidence = serializers.SerializerMethodField()
    approver_selection = serializers.JSONField(required=False, allow_null=True)
    approver_position = serializers.JSONField(required=False, allow_null=True)
    official_station = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    
    # Approval and signature data
    approvals = SignatureSerializer(source="signature_set", many=True, read_only=True)  
    employee_signature = EmployeeSignatureSerializer(read_only=True)

    class Meta:
        model = TravelOrder
        fields = '__all__'

    def get_prepared_by_name(self, obj):
        if obj.prepared_by:
            prefix_str = f"{obj.prepared_by.prefix} " if obj.prepared_by.prefix else ""
            return f"{prefix_str}{obj.prepared_by.first_name} {obj.prepared_by.last_name}"
        return None
    
    def get_prepared_by_position(self, obj):
        if obj.prepared_by and obj.prepared_by.employee_position:
            return obj.prepared_by.employee_position.position_name
        return None

    def get_employee_names(self, obj):
        return [u.full_name for u in obj.employees.all()]

    def get_evidence(self, obj):
        if obj.evidence:
            from django.conf import settings
            # Get the request from context to build proper URL
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(f"{settings.MEDIA_URL}{obj.evidence.name}")
            else:
                # Fallback to localhost if no request context
                return f"http://localhost:8000{settings.MEDIA_URL}{obj.evidence.name}"
        return None

    def create(self, validated_data):
        itinerary_data = validated_data.pop('itinerary')
        employees_data = validated_data.pop('employees')

        travel_order = TravelOrder.objects.create(**validated_data)
        travel_order.employees.set(employees_data)

        # Use ItinerarySerializer to create itinerary entries
        itinerary_serializer = ItinerarySerializer()
        for item in itinerary_data:
            # Remove fields that shouldn't be passed to create (for amend mode)
            item.pop('travel_order', None)
            item.pop('id', None)
            # Add travel_order instance to the item data
            item['travel_order'] = travel_order
            # Use the serializer's create method
            itinerary_serializer.create(item)

        return travel_order

    def update(self, instance, validated_data):
        itinerary_data = validated_data.pop('itinerary', [])
        employees_data = validated_data.pop('employees', [])

        # Update TravelOrder fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        # Update ManyToMany employees
        instance.employees.set(employees_data)

        # Refresh itineraries
        instance.itinerary.all().delete()
        # Use ItinerarySerializer to create itinerary entries
        itinerary_serializer = ItinerarySerializer()
        for item in itinerary_data:
            # Remove fields that shouldn't be passed to create (for amend mode)
            item.pop('travel_order', None)
            item.pop('id', None)
            # Add travel_order instance to the item data
            item['travel_order'] = instance
            # Use the serializer's create method
            itinerary_serializer.create(item)

        return instance



class EmployeePositionSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmployeePosition
        fields = ['id', 'position_name', 'is_archived']



class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True)

    # Computed fields
    full_name = serializers.SerializerMethodField()
    employee_position = serializers.PrimaryKeyRelatedField(queryset=EmployeePosition.objects.all(), allow_null=True, required=False)
    employee_position_name = serializers.SerializerMethodField()

    # Enum display fields
    user_level_display = serializers.SerializerMethodField()
    employee_type_display = serializers.SerializerMethodField()
    
    type_of_user_display = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser
        fields = [
            'id', 'username', 'email', 'password',
            'prefix',
            'user_level', 'user_level_display',
            'employee_type', 'employee_type_display',
            'type_of_user', 'type_of_user_display',
            'first_name', 'last_name',
            'full_name', 'employee_position', 'employee_position_name',
            'must_change_password'
        ]

    def get_full_name(self, obj):
        prefix_str = f"{obj.prefix} " if obj.prefix else ""
        return f"{prefix_str}{obj.first_name} {obj.last_name}"

    def get_user_level_display(self, obj):
        return obj.get_user_level_display()

    def get_employee_type_display(self, obj):
        return obj.get_employee_type_display()

    def get_type_of_user_display(self, obj):  
        return obj.get_type_of_user_display()

    def get_employee_position_name(self, obj):
        return obj.employee_position.position_name if obj.employee_position else None

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = CustomUser(**validated_data)
        user.set_password(password)
        user.save()
        return user



    
class TravelOrderSimpleSerializer(serializers.ModelSerializer):
    employee_names = serializers.SerializerMethodField()
    prepared_by_name = serializers.SerializerMethodField()
    office = serializers.SerializerMethodField()
    itinerary = ItinerarySerializer(many=True, read_only=True)
    approvals = SignatureSerializer(source="signature_set", many=True, read_only=True)
    employee_signature = EmployeeSignatureSerializer(read_only=True)
    
    class Meta:
        model = TravelOrder
        fields = ['id', 'travel_order_number', 'destination', 'distance', 'date_travel_from', 'date_travel_to', 'date_of_filing', 'fund_cluster', 'purpose', 'specific_role', 'official_station', 'employee_names', 'prepared_by_name', 'office', 'itinerary', 'approvals', 'employee_signature']
    
    def get_prepared_by_name(self, obj):
        if obj.prepared_by:
            return obj.prepared_by.full_name
        return None
    
    def get_office(self, obj):
        if obj.prepared_by and obj.prepared_by.employee_type:
            return obj.prepared_by.employee_type
        return None
    
    def get_employee_names(self, obj):
        return [u.full_name for u in obj.employees.all()]




class AfterTravelReportSerializer(serializers.ModelSerializer):
    prepared_by = serializers.PrimaryKeyRelatedField(many=True, queryset=CustomUser.objects.all())
    prepared_by_names = serializers.SerializerMethodField()
    prepared_by_positions = serializers.SerializerMethodField()
    office_head_name = serializers.CharField(source='office_head.full_name', read_only=True)
    office_head_position = serializers.SerializerMethodField()
    regional_director_name = serializers.CharField(source='regional_director.full_name', read_only=True)
    regional_director_position = serializers.SerializerMethodField()
    photo_documentation_urls = serializers.SerializerMethodField()
    
    class Meta:
        model = AfterTravelReport
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')
    
    def get_prepared_by_names(self, obj):
        return [f"{user.full_name}" for user in obj.prepared_by.all()]
    
    def get_prepared_by_positions(self, obj):
        return [user.employee_position.position_name if user.employee_position else 'No Position' for user in obj.prepared_by.all()]
    
    def get_office_head_position(self, obj):
        if obj.office_head and obj.office_head.employee_position:
            return obj.office_head.employee_position.position_name
        return 'No Position'
    
    def get_regional_director_position(self, obj):
        if obj.regional_director and obj.regional_director.employee_position:
            return obj.regional_director.employee_position.position_name
        return 'No Position'
    
    def get_photo_documentation_urls(self, obj):
        if obj.photo_documentation:
            from django.conf import settings
            request = self.context.get('request')
            base_url = request.build_absolute_uri(settings.MEDIA_URL) if request else f"http://localhost:8000{settings.MEDIA_URL}"
            return [f"{base_url}{photo_path}" for photo_path in obj.photo_documentation]
        return []

class CertificateOfTravelSerializer(serializers.ModelSerializer):
    agency_head = serializers.PrimaryKeyRelatedField(queryset=CustomUser.objects.filter(user_level='director'), allow_null=True, required=False)
    agency_head_name = serializers.CharField(source='agency_head.full_name', read_only=True)
    respectfully_submitted = serializers.PrimaryKeyRelatedField(many=True, queryset=CustomUser.objects.all())
    respectfully_submitted_names = serializers.SerializerMethodField()
    respectfully_submitted_positions = serializers.SerializerMethodField()
    approved = serializers.PrimaryKeyRelatedField(queryset=CustomUser.objects.all(), allow_null=True, required=False)
    approved_name = serializers.CharField(source='approved.full_name', read_only=True)
    approved_position = serializers.SerializerMethodField()
    fund_cluster_display = serializers.CharField(source='get_fund_cluster_display', read_only=True)
    station_display = serializers.CharField(source='get_station_display', read_only=True)
    deviation_type_display = serializers.CharField(source='get_deviation_type_display', read_only=True)
    evidence_type_display = serializers.CharField(source='get_evidence_type_display', read_only=True)
    
    class Meta:
        model = CertificateOfTravel
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')
    
    def get_respectfully_submitted_names(self, obj):
        return [f"{user.full_name}" for user in obj.respectfully_submitted.all()]
    
    def get_respectfully_submitted_positions(self, obj):
        return [user.employee_position.position_name if user.employee_position else 'No position' for user in obj.respectfully_submitted.all()]
    
    def get_approved_position(self, obj):
        if obj.approved and obj.approved.employee_position:
            return obj.approved.employee_position.position_name
        return 'No position'

class LiquidationSerializer(serializers.ModelSerializer):
    travel_order = serializers.SerializerMethodField()
    travel_order_id = serializers.PrimaryKeyRelatedField(
        queryset=TravelOrder.objects.all(), source='travel_order', write_only=True
    )
    after_travel_report = AfterTravelReportSerializer(read_only=True)
    certificate_of_travel = CertificateOfTravelSerializer(read_only=True)
    uploaded_by_name = serializers.CharField(source='uploaded_by.full_name', read_only=True)
    uploaded_by_username = serializers.CharField(source='uploaded_by.username', read_only=True)
    
    # Reviewer information
    after_travel_report_reviewer_name = serializers.SerializerMethodField()
    certificate_of_travel_reviewer_name = serializers.SerializerMethodField()
    
    # Component status summary
    component_status_summary = serializers.SerializerMethodField()

    # Explicit file fields for better control and frontend usability
    certificate_of_appearance = serializers.SerializerMethodField()
    
    # Signature photo fields
    after_travel_report_reviewer_signature = serializers.SerializerMethodField()
    certificate_of_travel_reviewer_signature = serializers.SerializerMethodField()

    class Meta:
        model = Liquidation
        fields = '__all__'
        read_only_fields = (
            'uploaded_by', 'submitted_at',
            'reviewed_by_bookkeeper', 'reviewed_at_bookkeeper',
            'reviewed_by_accountant', 'reviewed_at_accountant'
        )
    
    def get_travel_order(self, obj):
        """Get travel order data, handling broken relationships gracefully"""
        try:
            if obj.travel_order:
                return TravelOrderSimpleSerializer(obj.travel_order, context=self.context).data
            else:
                return None
        except:
            # Handle broken relationships
            return {
                'id': None,
                'travel_order_number': 'Travel Order Deleted',
                'destination': 'N/A',
                'date_travel_from': None,
                'date_travel_to': None,
                'status': 'Deleted'
            }
    
    def get_component_status_summary(self, obj):
        """Get a summary of all component statuses"""
        return obj.get_component_status_summary()
    
    def get_after_travel_report_reviewer_name(self, obj):
        """Get the full name of the after travel report reviewer"""
        if obj.after_travel_report_reviewer:
            return f"{obj.after_travel_report_reviewer.first_name} {obj.after_travel_report_reviewer.last_name}"
        return None
    
    def get_certificate_of_travel_reviewer_name(self, obj):
        """Get the full name of the certificate of travel reviewer"""
        if obj.certificate_of_travel_reviewer:
            return f"{obj.certificate_of_travel_reviewer.first_name} {obj.certificate_of_travel_reviewer.last_name}"
        return None
    
    def get_certificate_of_appearance(self, obj):
        """Get the full URL for the certificate of appearance file"""
        if obj.certificate_of_appearance:
            from django.conf import settings
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.certificate_of_appearance.url)
            else:
                # Fallback to localhost if no request context
                return f"http://localhost:8000{obj.certificate_of_appearance.url}"
        return None
    
    def get_after_travel_report_reviewer_signature(self, obj):
        """Get the full URL for the after travel report reviewer signature photo"""
        if obj.after_travel_report_reviewer_signature:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.after_travel_report_reviewer_signature.url)
            return obj.after_travel_report_reviewer_signature.url
        return None
    
    def get_certificate_of_travel_reviewer_signature(self, obj):
        """Get the full URL for the certificate of travel reviewer signature photo"""
        if obj.certificate_of_travel_reviewer_signature:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.certificate_of_travel_reviewer_signature.url)
            return obj.certificate_of_travel_reviewer_signature.url
        return None
    
    def to_representation(self, instance):
        """Override to pass request context to nested serializers"""
        data = super().to_representation(instance)
        
        # Pass request context to nested serializers
        if instance.after_travel_report:
            after_travel_serializer = AfterTravelReportSerializer(
                instance.after_travel_report, 
                context=self.context
            )
            data['after_travel_report'] = after_travel_serializer.data
        
        if instance.certificate_of_travel:
            certificate_serializer = CertificateOfTravelSerializer(
                instance.certificate_of_travel, 
                context=self.context
            )
            data['certificate_of_travel'] = certificate_serializer.data
            
        return data

class NotificationSerializer(serializers.ModelSerializer):
    travel_order_destination = serializers.CharField(source='travel_order.destination', read_only=True)
    travel_order_id = serializers.IntegerField(source='travel_order.id', read_only=True)
    
    class Meta:
        model = Notification
        fields = [
            'id', 'notification_type', 'title', 'message', 
            'is_read', 'email_sent', 'email_sent_at', 'created_at', 
            'travel_order_destination', 'travel_order_id'
        ]


class AuditLogSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.full_name', read_only=True)
    user_level = serializers.CharField(source='user.user_level', read_only=True)
    action_display = serializers.CharField(source='get_action_display', read_only=True)
    resource_type_display = serializers.CharField(source='get_resource_type_display', read_only=True)
    
    class Meta:
        model = AuditLog
        fields = [
            'id', 'user', 'user_name', 'user_level', 'action', 'action_display',
            'resource_type', 'resource_type_display', 'resource_id', 'resource_name',
            'description', 'user_agent', 'timestamp', 'metadata'
        ]
        read_only_fields = ['timestamp']


class BackupSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(source='created_by.full_name', read_only=True)
    backup_type_display = serializers.CharField(source='get_backup_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    file_size_display = serializers.SerializerMethodField()
    
    class Meta:
        model = Backup
        fields = [
            'id', 'name', 'backup_type', 'backup_type_display', 'file_path', 
            'file_size', 'file_size_display', 'status', 'status_display',
            'created_by', 'created_by_name', 'created_at', 'completed_at',
            'description', 'metadata'
        ]
        read_only_fields = ['created_at', 'completed_at']
    
    def get_file_size_display(self, obj):
        if obj.file_size:
            size = obj.file_size
            for unit in ['B', 'KB', 'MB', 'GB']:
                if size < 1024.0:
                    return f"{size:.1f} {unit}"
                size /= 1024.0
            return f"{size:.1f} TB"
        return None


class RestoreSerializer(serializers.ModelSerializer):
    restored_by_name = serializers.CharField(source='restored_by.full_name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    original_backup_name = serializers.CharField(source='original_backup.name', read_only=True)
    
    class Meta:
        model = Restore
        fields = [
            'id', 'backup_file', 'original_backup', 'original_backup_name',
            'status', 'status_display', 'restored_by', 'restored_by_name',
            'created_at', 'completed_at', 'description', 'error_message', 'metadata'
        ]
        read_only_fields = ['created_at', 'completed_at']