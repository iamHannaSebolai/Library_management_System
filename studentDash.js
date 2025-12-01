/*initalise firebase
connecting the project with the cloud*/ 

// Import the functions you need from the SDKs you need
import {initializeApp} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";

import {
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";

import {
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  increment, 
  onSnapshot,
  getDoc, 
  setDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";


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
const db = getFirestore(app);

// DOM element
const borrowedCountElement = document.getElementById("borrowed-books");
const returnBtn = newRow.querySelector(".return-btn");
const statusBtn = newRow.querySelector(".status-btn");
const table = document.querySelector(".sec4 table");

// Hardcoded user ID for now (you can replace with current user)
//const userId = "mITCfO4hegdCMtSCz5EFEnURrGI2";

/*--------------------------------------
=== show total borrowed books widget ===
-----------------------------------------*/
// 🔹 Function: Count total borrowed books
async function updateBorrowedBooksCount() {
  try {
    // Reference the subcollection "book-History"
    const userDocRef = doc(db, "user", userId);
    const bookHistoryRef = collection(userDocRef, "book-History");

    // Get all documents inside that subcollection
    const snapshot = await getDocs(bookHistoryRef);
    const totalBorrowed = snapshot.size;

    // Update the HTML
    borrowedCountElement.textContent = totalBorrowed;
    console.log(`📚 User has borrowed ${totalBorrowed} books.`);
  } catch (error) {
    console.error("❌ Error getting borrowed books:", error);
    borrowedCountElement.textContent = "0";
  }
}

// 🔹 OPTIONAL: Real-time listener (auto-updates)
function listenToBorrowedBooks() {
  const userDocRef = doc(db, "user", userId);
  const bookHistoryRef = collection(userDocRef, "book-History");

  onSnapshot(bookHistoryRef, (snapshot) => {
    borrowedCountElement.textContent = snapshot.size;
    console.log(`🔄 Borrowed count updated: ${snapshot.size}`);
  });
}

// 🔹 Run once when page loads

document.addEventListener("DOMContentLoaded", () => {
 //updateBorrowedBooksCount();  // one-time load
 listenToBorrowedBooks();     // optional real-time updates
});


/*-------------------------
=== show borrowed books ===
----------------------------*/
function borrowedBook(book,bookId){
  let thead = table.querySelector("thead");
  if(!thead){
    thead = document.createElement("thead");
  
    thead.innerHTML = `
      <tr>
        <th>Book</th>
        <th>Borrow Date</th>
        <th>Return Date</th>
        <th>Status</th>
        <th>Action</th>
      </tr>
    `;
    table.appendChild(thead);
    }
// Append the header to the table
  const newRow = document.createElement("tr");
  newRow.classList.add("book-tb");
  newRow.dataset.id=book.id;

  newRow.innerHTML = `
    
    
    
      <td>
        <div>
          <img src="https://placehold.co/150x200?text=${encodeURIComponent(book.title)}" alt="${book.title}">
          <div>
            <h4>${book.title}</h4>
            <p class="author">${book.author}</p>
          </div>
        </div>
      </td>
      <td><p>Borrow date</p></td>
      <td><p>Return date</p></td>
      <td><p class="status-btn">${book.status}</p></td>
      <td><button class = "return-btn">Return Now</button></td>
    
  `
  table.appendChild(newRow);

  

/*---------------------
=== return books ===
-------------------------*/ 
  returnBtn.addEventListener("click", async()=>{
    const bookRef = doc(db, "books", book.id);
    const bookDataSnap = await getDoc(bookRef);

    if (!bookDataSnap.exists()) {
      console.error("Book not found in Firestore:", book.id);
      return;
    }

    const bookData = bookDataSnap.data();
    console.log("Returning book:", bookData.title);

    try{
    // allow return when copis are 0 and status is unavailable or if logic is to always allow increment
      if(bookData.availableCopies==0 && bookData.status =='Unavailable'){
        await updateDoc(bookRef, { 
          availableCopies: increment(1),
          status: "Available"
        // copiesSpan.textContent = book.availableCopies;
        });
      }
    
      else if(bookData.availableCopies <bookData.totalCopies){
        await updateDoc(bookRef,{
          availableCopies:increment(1)
        });
      }

      await deleteBook(book.id);
      newRow.remove();
      console.log("book returned and removed from table.")
    }
    catch(error){
      console.log("error returning book:",error)
    }
});


/*---------------------
=== delete books ===
-------------------------*/ 

async function deleteBook(docID) {
  try{
    const userDocRef = doc(db, "user", "mITCfO4hegdCMtSCz5EFEnURrGI2");

    await deleteDoc(doc(userDocRef,"book-History",docID));
    console.log('document deleted')
    //const bookHistoryCollectionRef = collection(userDocRef, "book-History");
  }
  catch(error){
    console.log("error in deleting book", error)
  }
}

}

async function getBooksFromFirestore() {
  try {
    const user = auth.currentUser;
    if (!user) {
      console.warn("⚠️ No user logged in. Cannot load borrowed books.");
      return;
     }
    const userDocRef = doc(db, "user", user.uid);
    const bookHistoryDocRef = collection(userDocRef, "book-History");

    table.innerHTML ="";
    const snapshot = await getDocs(bookHistoryDocRef);

    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      borrowedBook({
        id:docSnap.id,
        title: data.title,
        author: data.author,
        status: data.status || "available",
        availableCopies:data.availableCopies
      });
    })
  } catch (error) {
    console.error("Error loading books:", error);
  }
}
// Load all existing books from Firestore when page loads
window.addEventListener("DOMContentLoaded", getBooksFromFirestore);


onAuthStateChanged(auth, (user) => {
  if (user) {
    console.log(`👤 Logged in as ${user.email}`);
    listenToBorrowedCount(user);
    loadBorrowedBooks(user);
  } else {
    console.warn("⚠️ No user logged in — redirecting...");
    window.location.href = "login.html";
  }
});

/*---------------------
=== LogOut ===
-------------------------*/ 
const logoutBtn = document.getElementById("logout-but");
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
