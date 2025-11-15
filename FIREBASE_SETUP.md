# Firebase Firestore Security Rules

To allow the admin dashboard to access Firestore, you need to update your Firebase Firestore security rules.

## Steps to Update Firestore Rules:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **agritech-dff7a**
3. Go to **Firestore Database** in the left sidebar
4. Click on the **Rules** tab
5. Replace the existing rules with the following:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read and write
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
    
    // Vendors collection
    match /vendors/{vendorId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
      
      // Items subcollection
      match /items/{itemId} {
        allow read: if request.auth != null;
        allow write: if request.auth != null;
      }
    }
  }
}
```

6. Click **Publish** to save the rules

## Alternative: Allow All Access (For Development Only)

If you want to allow all access for development purposes (NOT recommended for production):

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

## Admin User Credentials

- **Email:** uxdsrini@gmail.com
- **Password:** Admin@2123
- **UID:** WjnWXyKXT9fU41mlB1aldeJaXgv2

After updating the Firestore rules, refresh your browser and log in again.
