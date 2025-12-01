// Import Firebase SDKs
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { 
  getAuth, 
  onAuthStateChanged, 
  signOut 
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";
import { 
  getFirestore, 
  collection, 
  getDocs, 
  doc, 
  updateDoc, 
  increment, 
  deleteDoc, 
  onSnapshot, 
  getDoc 
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";

// Firebase config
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
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// DOM elements
const borrowedCountElement = document.getElementById("borrowed-books");
const table = document.querySelector(".sec4 table");
const logoutBtn = document.getElementById("logout-but");

/*--------------------------------------
=== Handle borrowed books display ===
-----------------------------------------*/
async function loadBorrowedBooks(user) {
  try {
    const userDocRef = doc(db, "user", user.uid);
    const bookHistoryRef = collection(userDocRef, "book-History");

    // Clear previous data
    table.innerHTML = "";

    // Header
    const thead = document.createElement("thead");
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

    // Get all borrowed books
    const snapshot = await getDocs(bookHistoryRef);

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      displayBorrowedBook(user.uid, docSnap.id, data);
    });

    // Update total count
    borrowedCountElement.textContent = snapshot.size;
  } catch (error) {
    console.error("Error loading borrowed books:", error);
  }
}

/*--------------------------------------
=== Show individual borrowed book row ===
-----------------------------------------*/
function displayBorrowedBook(userId, bookId, book) {
  const newRow = document.createElement("tr");
  newRow.classList.add("book-tb");
  newRow.dataset.id = bookId;

  newRow.innerHTML = `
    <td>
      <div>
        <img src="https://placehold.co/80x100?text=${encodeURIComponent(book.title)}" alt="${book.title}">
        <div>
          <h4>${book.title}</h4>
          <p class="author">${book.author}</p>
        </div>
      </div>
    </td>
    <td><p>${book.borrowDate || "N/A"}</p></td>
    <td><p>${book.returnDate || "N/A"}</p></td>
    <td><p class="status-btn">${book.status || "Borrowed"}</p></td>
    <td><button class="return-btn">Return Now</button></td>
  `;

  table.appendChild(newRow);

  const returnBtn = newRow.querySelector(".return-btn");
  returnBtn.addEventListener("click", async () => {
    await returnBook(userId, bookId, book, newRow);
  });
}

/*--------------------------------------
=== Return book logic ===
-----------------------------------------*/
async function returnBook(userId, bookId, book, rowElement) {
  try {
    const bookRef = doc(db, "books", bookId);
    const bookSnap = await getDoc(bookRef);

    if (!bookSnap.exists()) {
      console.warn("Book not found:", bookId);
      return;
    }

    const bookData = bookSnap.data();
    const newAvailable = Math.min(bookData.availableCopies + 1, bookData.totalCopies);

    await updateDoc(bookRef, {
      availableCopies: newAvailable,
      status: newAvailable === 0 ? "Unavailable" : "Available"
    });

    // Delete from user's book history
    const userDocRef = doc(db, "user", userId);
    await deleteDoc(doc(userDocRef, "book-History", bookId));

    rowElement.remove();
    console.log(`✅ Book "${book.title}" returned.`);
  } catch (error) {
    console.error("Error returning book:", error);
  }
}

/*--------------------------------------
=== Real-time borrowed count ===
-----------------------------------------*/
function listenToBorrowedCount(user) {
  const userDocRef = doc(db, "user", user.uid);
  const bookHistoryRef = collection(userDocRef, "book-History");

  onSnapshot(bookHistoryRef, (snapshot) => {
    borrowedCountElement.textContent = snapshot.size;
  });
}

/*--------------------------------------
=== Auth state listener ===
-----------------------------------------*/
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

/*--------------------------------------
=== Logout Function ===
-----------------------------------------*/
if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    try {
      await signOut(auth);
      window.location.href = "login.html";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  });
}
