import { useState, useRef } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { updateUserProfile } from '../services/userService';
import { uploadAvatar, updateAvatarUrl } from '../services/storageService';
import { getInitials } from '../utils/taskUtils';
import styles from '../styles/Profile.module.css';

export default function Profile() {
  const { user, loading, refreshUser } = useAuthContext();
  const [fullName, setFullName] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const displayedFullName = fullName || user?.full_name || '';

  if (loading || !user) {
    return <div className={styles.loadingWrapper}>Loading profile...</div>;
  }

  async function handleAvatarUpload(event: React.ChangeEvent<HTMLInputElement>) {
    if (!user) return;
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setStatus('Uploading avatar...');

    const { url, error: uploadError } = await uploadAvatar(user.id, file);
    
    if (uploadError || !url) {
      setStatus('Failed to upload avatar.');
      setIsUploading(false);
      return;
    }

    const { error: dbError } = await updateAvatarUrl(user.id, url);

    if (dbError) {
      console.error("Avatar DB update error:", dbError);
      setStatus(`Failed to save avatar URL: ${dbError.message || JSON.stringify(dbError)}`);
    } else {
      setStatus('Avatar updated successfully.');
      await refreshUser();
    }

    setIsUploading(false);
  }

  async function handleSave() {
    if (!user) return;
    setIsSaving(true);
    setStatus(null);

    const updatedName = fullName || user.full_name || null;
    const { error } = await updateUserProfile(user.id, { full_name: updatedName });
    if (error) {
      setStatus('Failed to update profile.');
    } else {
      setStatus('Profile updated successfully.');
    }

    setIsSaving(false);
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.headerTitle}>Profile</h1>
        <p className={styles.headerSubtitle}>Edit your user information and access account tools.</p>
      </div>

      <div className={styles.card}>
        <div className={styles.avatarSection}>
          {user.avatar ? (
            <img src={user.avatar} alt="Profile" className={styles.avatarImage} />
          ) : (
            <div className={styles.avatarPlaceholder}>
              {getInitials(user.full_name)}
            </div>
          )}
          <div>
            <button 
              className={styles.avatarUploadBtn} 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              {isUploading ? 'Uploading...' : 'Change Picture'}
            </button>
            <input 
              type="file" 
              accept="image/*" 
              className={styles.avatarUploadInput} 
              ref={fileInputRef}
              onChange={handleAvatarUpload}
            />
          </div>
        </div>

        <label className={styles.label}>Full name</label>
        <input
          type="text"
          value={displayedFullName}
          onChange={e => setFullName(e.target.value)}
          className={styles.input}
          placeholder="Enter your full name"
        />

        <label className={styles.label}>Email</label>
        <input type="email" value={user.email} readOnly className={styles.disabledInput} />

        <label className={styles.label}>Role</label>
        <input type="text" value={user.role} readOnly className={styles.disabledInput} />

        <div className={styles.actions}>
          <button className={styles.saveButton} onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
          <a href="/reset-password" className={styles.resetLink}>
            Reset password
          </a>
        </div>

        {status && <div className={styles.statusMessage}>{status}</div>}
      </div>

      <div className={styles.tipBox}>
        <strong>Tip:</strong> Keep your profile up-to-date so your team knows who you are!
      </div>
    </div>
  );
}
