import CustomButton from '@/components/CustomButton';
import InputField from '@/components/InputField';
import { icons } from '@/constants';
import { useClerk, useUser } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const Profile = () => {
  const { user } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();

  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Form states
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.primaryEmailAddress?.emailAddress || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace('/(auth)/welcome');
    } catch (error) {
      console.error('Error signing out:', error);
      Alert.alert('Error', 'Failed to sign out. Please try again.');
    }
  };

  const handleUpdateProfile = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      // Update name if changed
      if (formData.firstName !== user.firstName || formData.lastName !== user.lastName) {
        await user.update({
          firstName: formData.firstName,
          lastName: formData.lastName,
        });
      }
      // Update password if all password fields are filled
      if (formData.currentPassword && formData.newPassword && formData.confirmPassword) {
        if (formData.newPassword !== formData.confirmPassword) {
          Alert.alert('Error', 'New passwords do not match.');
          setIsLoading(false);
          return;
        }

        if (formData.newPassword.length < 8) {
          Alert.alert('Error', 'Password must be at least 8 characters long.');
          setIsLoading(false);
          return;
        }

        await user.updatePassword({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        });
        
        // Clear password fields after successful update
        setFormData(prev => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        }));
      }

      Alert.alert('Success', 'Profile updated successfully!');
      setIsEditing(false);
    } catch (error: any) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', error.errors?.[0]?.longMessage || 'Failed to update profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setFormData({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.primaryEmailAddress?.emailAddress || '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setIsEditing(false);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </Text>
          </View>
          <View style={styles.avatarBadge}>
            <Text style={styles.avatarBadgeText}>🚗</Text>
          </View>
        </View>
        <Text style={styles.userName}>
          {user?.firstName} {user?.lastName}
        </Text>
        <Text style={styles.userEmail}>
          {user?.primaryEmailAddress?.emailAddress}
        </Text>
      </View>

      {/* Profile Information Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Profile Information</Text>
          {!isEditing && (
            <TouchableOpacity onPress={() => setIsEditing(true)}>
              <Text style={styles.editButton}>Edit</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.form}>
          <View style={styles.row}>
            <View style={styles.halfInput}>
              <InputField
                label="First Name"
                placeholder="First name"
                value={formData.firstName}
                onChangeText={(value) => setFormData(prev => ({ ...prev, firstName: value }))}
                editable={isEditing}
                style={isEditing ? styles.inputEditable : styles.inputDisabled}
              />
            </View>
            <View style={styles.halfInput}>
              <InputField
                label="Last Name"
                placeholder="Last name"
                value={formData.lastName}
                onChangeText={(value) => setFormData(prev => ({ ...prev, lastName: value }))}
                editable={isEditing}
                style={isEditing ? styles.inputEditable : styles.inputDisabled}
              />
            </View>
          </View>

          <InputField
            label="Email Address"
            placeholder="your@email.com"
            icon={icons.email}
            keyboardType="email-address"
            autoCapitalize="none"
            value={formData.email}
            onChangeText={(value) => setFormData(prev => ({ ...prev, email: value }))}
            editable={isEditing}
            style={isEditing ? styles.inputEditable : styles.inputDisabled}
          />
        </View>

        {isEditing && (
          <View style={styles.editActions}>
            <CustomButton
              title="Cancel"
              onPress={handleCancelEdit}
              bgVariant="outline"
              style={styles.cancelButton}
              
            />
            <CustomButton
              title={isLoading ? "Updating..." : "Save Changes"}
              onPress={handleUpdateProfile}
              disabled={isLoading}
              style={styles.saveButton}
            />
          </View>
        )}
      </View>

      {/* Change Password Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Change Password</Text>
        <Text style={styles.sectionSubtitle}>
          Update your password to keep your account secure
        </Text>

        <View style={styles.form}>
          <InputField
            label="Current Password"
            placeholder="Enter current password"
            icon={icons.lock}
            secureTextEntry
            value={formData.currentPassword}
            onChangeText={(value) => setFormData(prev => ({ ...prev, currentPassword: value }))}
            style={isEditing ? styles.inputEditable : styles.inputDisabled}
            editable={isEditing}
          />
          <InputField
            label="New Password"
            placeholder="Enter new password"
            icon={icons.lock}
            secureTextEntry
            value={formData.newPassword}
            onChangeText={(value) => setFormData(prev => ({ ...prev, newPassword: value }))}
            style={isEditing ? styles.inputEditable : styles.inputDisabled}
            editable={isEditing}
          />
          <InputField
            label="Confirm New Password"
            placeholder="Confirm new password"
            icon={icons.lock}
            secureTextEntry
            value={formData.confirmPassword}
            onChangeText={(value) => setFormData(prev => ({ ...prev, confirmPassword: value }))}
            style={isEditing ? styles.inputEditable : styles.inputDisabled}
            editable={isEditing}
          />
        </View>
      </View>

      {/* Account Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Actions</Text>
        
        <CustomButton
          title="Sign Out"
          onPress={handleSignOut}
          bgVariant="outline"
          style={styles.signOutButton}
        />
        
        <TouchableOpacity style={styles.deleteAccountButton}>
          <Text style={styles.deleteAccountText}>Delete Account</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFBFF',
  },
  header: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: 'Jakarta-Bold',
  },
  avatarBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#10B981',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarBadgeText: {
    fontSize: 14,
  },
  userName: {
    fontSize: 24,
    fontFamily: 'Jakarta-Bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    fontFamily: 'Jakarta-Regular',
    color: '#6B7280',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 24,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Jakarta-SemiBold',
    color: '#1F2937',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontFamily: 'Jakarta-Regular',
    color: '#6B7280',
    marginBottom: 20,
    lineHeight: 20,
  },
  editButton: {
    fontSize: 16,
    fontFamily: 'Jakarta-SemiBold',
    color: '#3B82F6',
  },
  form: {
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  inputEditable: {
    backgroundColor: '#F8FAFC',
  },
  inputDisabled: {
    backgroundColor: '#F9FAFB',
    opacity: 0.7,
  },
  editActions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f44336',
  
  },
  saveButton: {
    flex: 2,
  },
  signOutButton: {
    marginBottom: 12,
    backgroundColor: '#f44336',
  },
  deleteAccountButton: {
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    backgroundColor: '#FEF2F2',
  },
  deleteAccountText: {
    fontSize: 16,
    fontFamily: 'Jakarta-Medium',
    color: '#DC2626',
  },
  footer: {
    alignItems: 'center',
    padding: 24,
    marginBottom: 20,
  },
  footerText: {
    fontSize: 14,
    fontFamily: 'Jakarta-Regular',
    color: '#9CA3AF',
  },
});

export default Profile;