/*initalise firebase
connecting the project with the cloud*/ 

// Import the functions you need from the SDKs you need
import {initializeApp} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import {getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} 
from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";
import {getFirestore, doc, setDoc,getDoc} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyDsJQxkJ0Mo1LafoTUS3X4IgVIiylfJRvc",
  authDomain: "library-management-syste-48122.firebaseapp.com",
  projectId: "library-management-syste-48122",
  storageBucket: "library-management-syste-48122.firebasestorage.app",
  messagingSenderId: "266018337075",
  appId: "1:266018337075:web:3a19545a61fc6daf214e46",
  measurementId: "G-6RJ84H6Y9D"
};

// Initialize Firebase
const app= initializeApp(firebaseConfig);
const auth = getAuth(app);
const db =getFirestore(app);
const signUpButton = document.getElementById("but-signUp")
const logoutBtn = document.getElementById("logout-but")

if(signUpButton){
    signUpButton.addEventListener("click",signUp)
}





   /*
    // Example Firestore document for each user:
    // users/{uid} => { role: "admin" or "student" }
// after login
    const userDoc = await getDoc(doc(db, "users", user.uid));
    const role = userDoc.data().role;
    if (role === "admin") {
        window.location.href = "AdminDash.html";
    } 
    else {
        window.location.href = "StudentPortal.html";
    }

    */ 



// check if you are logged in or out
/*
onAuthStateChanged(auth,(user)=>{
    if(user){
        if(window.location.pathname.includes('login.html')){
            //console.log('user is logged in')
            if(user.email =="admin1@gmail.com"){
                window.location.href="AdminDash.html";
            }
            else{
                window.location.href ="StudentPortal.html";
            
            }
        }
        
    }
    else{
       // console.log("user is logged out")
       if(!window.location.pathname.includes('login.html')){
            indow.location.href="login.html";
       }
    }
})*/
/*
onAuthStateChanged(auth, async (user) => {
  const currentPage = window.location.pathname;

  if (user) {
    // Redirect only if currently on login page
    if (currentPage.includes("login.html")) {
      try {
        const userRef = doc(db, "user", user.uid);
        const userDoc = await getDoc(userRef);

        if (userDoc.exists()) {
          const role = document.getElementById("role").value;

          switch (role) {
            
            case "Librarian":
              window.location.replace("AdminDash.html");
              break;
            case "Student":
              window.location.href = "StudentPortal.html";
              break;
            default:
              console.warn("⚠️ Unknown role:", role);
              window.location.href = "login.html";
          }
        } else {
          console.warn("⚠️ User document not found for:", user.uid);
          window.location.href = "login.html";
        }
      } catch (error) {
        console.error("Error fetching user role:", error);
        alert("⚠️ Something went wrong while loading your account.");
      }
    }
  } else {
    // If logged out, redirect to login page (unless already there)
    if (!currentPage.includes("login.html")) {
      window.location.href = "login.html";
    }
  }
});
*/


let redirecting = false;

onAuthStateChanged(auth, async (user) => {
  if (redirecting) return; // avoid loops
  const currentPage = window.location.pathname;

  if (user && currentPage.includes("login.html")) {
    redirecting = true;

    const userRef = doc(db, "user", user.uid);
    const userDoc = await getDoc(userRef);
    const role = userDoc?.data()?.role;

    if (role === "Librarian") window.location.replace("AdminDash.html");
    else if (role === "Student") window.location.replace("StudentPortal.html");
    else {
      redirecting = false;
      alert("Unknown role");
    }
  }
});








// sign out or log out 
async function LogOut(){
    try{
        await signOut(auth);
        window.location.href ='login.html';
    }
    catch(error){
        console.error("logout error:",error);
    }
}


if(logoutBtn){
    logoutBtn.addEventListener("click",LogOut)
}




// sign up function for student
function signUp(){
    
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const confirm_password = document.getElementById("Confirm-password").value;

    // information that will be saved
    const name = document.getElementById("name").value;
    const faculty = document.getElementById("faculty").value;
    const role = document.getElementById("role").value;
    // ensure that you entered the correct password in confirm password section
    if(password != confirm_password){
        alert("Passwords do not match!");
        return;
    }
    createUserWithEmailAndPassword(auth,email,password).then(async(userCredential)=> {
        const user = userCredential.user;

        await setDoc(doc(db,"user",user.uid), {
            name:name,
            email:email,
            faculty:faculty,
            role:role

        });


        //emily_test23

        // alert for succesful login
        alert("Succesful signup" + user.email);
        //console.log("User:", user);
        window.location.href ="login.html"
    })
    // alert for unsuccesful login
    .catch((error) =>{
        const errorCode = error.code;
        const errorMessage = error.message;
        //console.error("Error:", errorCode, errorMessage);
        alert("❌ Error: " + errorMessage);
    })
}


// login for admin
/*
const signInButton = document.getElementById("signin1");
if(signInButton){
    signInButton.addEventListener("click",signIN)
}
function signIN(){
    const email = document.getElementById("email1").value;
    const password = document.getElementById("password1").value;

    signInWithEmailAndPassword(auth,email,password).then((userCredential)=>{
        const user = userCredential.user;
        alert("✅ Logged in as " + user.email);
        if(email == "admin1@gmail.com"){
            window.location.href ="librarianDash.html";
        }
        else{
            window.location.href ='StudentPortal.html';
        }
    })
    .catch((error) =>{
        alert("❌ " + error.message)
    })
}*/

// --- Sign in button hookup ------------------------------------------------
const signInButton = document.getElementById("signin1");
if (signInButton) {
  signInButton.addEventListener("click", signIN);
}

//let redirecting = false; // guard to prevent double redirects

// --- Sign in function -----------------------------------------------------
//const signInButton = document.getElementById("signin1");
/*
if (signInButton) {
  signInButton.addEventListener("click", signIN);
}*/ 

async function signIN(e) {
  e?.preventDefault?.();

  const email = document.getElementById("email1").value.trim();
  const password = document.getElementById("password1").value.trim();

  if (!email || !password) {
    alert("Please enter both email and password.");
    return;
  }

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Fetch user role from Firestore
    const userRef = doc(db, "user", user.uid); // ✅ Correct collection
    const userDoc = await getDoc(userRef);

    if (userDoc.exists()) {
      const role = userDoc.data().role;

      alert(`✅ Logged in as ${user.email} (${role})`);

      if (role === "Librarian") {
        window.location.replace("AdminDash.html");
      } else if (role === "Student") {
        window.location.href = "StudentPortal.html";
      } else {
        alert("Unknown role. Please contact admin.");
      }
    } else {
      alert("⚠️ No user profile found in database. Please contact admin.");
    }
  } catch (error) {
    alert("❌ " + error.message);
  }
}







/*
testing
admin 
admin1@gmail.com
admin_test123
 */


/*
testing 
student 
Pepper Wesley
pepper@gmail.com
7890456
*/ 




    // to not hardcode the user
 