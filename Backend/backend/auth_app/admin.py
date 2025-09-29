from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser

class CustomUserAdmin(UserAdmin):
    """
    Specifies the admin interface options for the CustomUser model,
    including the new role and avatar fields.
    """
    model = CustomUser
    
    # Add 'role' to the list of fields displayed in the user list.
    list_display = ('username', 'email', 'first_name', 'last_name', 'is_staff', 'role')
    
    # Add 'role' and 'avatar' to the editable fields in the user detail view.
    # We add a new fieldset for 'Custom Fields'.
    fieldsets = UserAdmin.fieldsets + (
        ('Custom Fields', {'fields': ('role', 'avatar')}),
    )
    
    # Add the new fields to the add-user form as well.
    add_fieldsets = UserAdmin.add_fieldsets + (
        (None, {'fields': ('role', 'avatar')}),
    )

admin.site.register(CustomUser, CustomUserAdmin)