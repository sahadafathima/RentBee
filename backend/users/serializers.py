
from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Profile

User = get_user_model()


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )


class ProfileSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(source="user.id", read_only=True)
    full_name = serializers.CharField(source="user.full_name")
    email = serializers.EmailField(
        source="user.email",
        read_only=True
    )
    phone_number = serializers.CharField(
        source="user.phone_number"
    )
    is_staff = serializers.BooleanField(source="user.is_staff", read_only=True)
    is_superuser = serializers.BooleanField(source="user.is_superuser", read_only=True)
    is_active = serializers.BooleanField(source="user.is_active", read_only=True)
    is_email_verified = serializers.BooleanField(source="user.is_email_verified", read_only=True)
    is_phone_verified = serializers.BooleanField(source="user.is_phone_verified", read_only=True)
    created_at = serializers.DateTimeField(source="user.created_at", read_only=True)

    class Meta:
        model = Profile
        fields = [
            "user_id",
            "full_name",
            "email",
            "phone_number",
            "profile_image",
            "upi_id",
            "qr_code",
            "is_staff",
            "is_superuser",
            "is_active",
            "is_email_verified",
            "is_phone_verified",
            "created_at",
        ]

    def validate_phone_number(self, value):
        user = self.instance.user

        if User.objects.filter(
            phone_number=value
        ).exclude(pk=user.pk).exists():
            raise serializers.ValidationError(
                "This phone number is already registered."
            )

        return value

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        user = instance.user

        for field, value in user_data.items():
            setattr(user, field, value)

        user.save()

        return super().update(instance, validated_data)
