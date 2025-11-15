import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyD6qyPyr3tGGTjC3vBZ88jDiElojZebxjs",
  authDomain: "agritech-dff7a.firebaseapp.com",
  projectId: "agritech-dff7a",
  storageBucket: "agritech-dff7a.firebasestorage.app",
  messagingSenderId: "80507635582",
  appId: "1:80507635582:web:4b022f85c55c4e024a552f"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

async function createAdmin() {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      'uxdsrini@gmail.com',
      'Admin@2123'
    );
    console.log('✅ Admin user created successfully!');
    console.log('Email:', userCredential.user.email);
    console.log('UID:', userCredential.user.uid);
    process.exit(0);
  } catch (error: any) {
    if (error.code === 'auth/email-already-in-use') {
      console.log('ℹ️  Admin user already exists with this email.');
    } else {
      console.error('❌ Error creating admin user:', error.message);
    }
    process.exit(1);
  }
}

createAdmin();
