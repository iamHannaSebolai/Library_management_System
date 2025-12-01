import { 
  initializeApp 
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";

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


import {getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword,
    onAuthStateChanged,
    
} 
from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";


// 🔹 Firebase Config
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
const db = getFirestore(app);
const auth = getAuth(app);


/*
onAuthStateChanged(auth, async (user) => {
    const welcomeMessage = document.getElementById("display-userName");
    if (user) {
        // Redirect only if on login page
        const userDoc = await getDoc(doc(db, "users", user.uid));
        const userData = userDoc.data();
      if (userDoc.exists()) {
        
        welcomeMessage.textContent = `Welcome,${userData.name}!`
      } 
      //else {

       //welcomeMessage.textContent = `Welcome,${userData.email}!`
       // }
        
    } else {
        // If logged out, send back to login
        window.location.href = "login.html";
        
    }
});*/ 





// HTML container
const bookContainer = document.querySelector(".main-books");

/*---------------------
=== load book function ===
-------------------------*/ 

// Retrieve and display all books
async function loadBooks() {
  try {
    const snapshot = await getDocs(collection(db, "books"));
    bookContainer.innerHTML = ""; // Clear container
    //const genres = new Set(); // store unique genres

    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      createBookCard(docSnap.id, data);

   });
    
 }
 catch (err) {
    console.error("Error loading books:", err);
  }
}

/*---------------------
=== filter books by genre ===
-------------------------*/ 

// Load all genres dynamically from Firestore
async function loadGenres() {
  const genreFilter = document.getElementById("genre-filter");
  const snapshot = await getDocs(collection(db, "books"));
  const genres = new Set();

  // Collect unique genres (lowercased)
  snapshot.forEach(docSnap => {
    const data = docSnap.data();
    if (data.genre) genres.add(data.genre.trim().toLowerCase());
  });

  // Reset the filter section
  genreFilter.innerHTML = `
    <label><input type="checkbox" value="all" class="genre-checkbox" checked> All</label>
  `;

  // Create a checkbox for each genre
  genres.forEach(genre => {
    const label = document.createElement("label");
    label.innerHTML = `
      <input type="checkbox" class="genre-checkbox" value="${genre}"> ${genre.charAt(0).toUpperCase() + genre.slice(1)}
    `;
    genreFilter.appendChild(label);
  });

  // Attach change listener
  const checkboxes = genreFilter.querySelectorAll(".genre-checkbox");
  checkboxes.forEach(cb => cb.addEventListener("change", handleGenreFilterChange));
}

// Handle genre filter change
function handleGenreFilterChange() {
  const checkboxes = document.querySelectorAll(".genre-checkbox");
  const allCheckbox = Array.from(checkboxes).find(cb => cb.value === "all");
  const selectedGenres = Array.from(checkboxes)
    .filter(cb => cb.checked && cb.value !== "all")
    .map(cb => cb.value.toLowerCase());

  if (this.value === "all" && this.checked) {
    // Uncheck others + show all
    checkboxes.forEach(cb => { if (cb.value !== "all") cb.checked = false; });
    showAllBooks();
    return;
  }

  if (this.value !== "all") {
    allCheckbox.checked = false;
  }

  if (selectedGenres.length === 0) {
    allCheckbox.checked = true;
    showAllBooks();
    return;
  }

  // Filter by selected genres
  const bookCards = document.querySelectorAll(".book-card");
  bookCards.forEach(card => {
    const genre = (card.dataset.genre || "").toLowerCase();
    card.style.display = selectedGenres.includes(genre) ? "" : "none";
  });
}

// Show all books
function showAllBooks() {
  document.querySelectorAll(".book-card").forEach(card => card.style.display = "");
}

/*---------------------
=== create book card ===
-------------------------*/ 

// Create a book card
function createBookCard(bookId, book) {
  const card = document.createElement("div");
  card.classList.add("book-card");
  card.dataset.genre = (book.genre || 'unknown').toLowerCase()
  card.setAttribute("data-author",(book.author ||"").trim())
  card.dataset.id =book.id;

  const copiesSpan = document.createElement("span");
  copiesSpan.classList.add("copies");
  copiesSpan.textContent = book.availableCopies;
  //console.log(book.availableCopies)
  card.innerHTML = `
    <img src="https://placehold.co/150x200?text=${encodeURIComponent(book.title)}" alt="${book.title}">
    <div class="book-info">
      <h3>${book.title}</h3>
      <p class="author">${book.author}</p>
      <p class ="genre">Genre:${book.genre || "unknown"}</p>
      <!--<p>Available Copies: <span class="copies">${book.availableCopies}</span></p>-->
      
      <button class="status-btn" id="Availability">${book.status || "Available"}</button>
      <button class ="borrow-btn">Borrow Book</button>
      
    </div>
  `;
//


  bookContainer.appendChild(card);

  const statusBtn = card.querySelector(".status-btn");
  //const copiesSpan = copies;
  //const returnBtn = card.querySelector(".return-btn");
  const borrowBtn = card.querySelector(".borrow-btn");

  // Update status color
  updateStatusColor(statusBtn);

  // Real-time updates
  const bookRef = doc(db, "books", bookId);
  onSnapshot(bookRef, (docSnap) => {
    if (docSnap.exists()) {
      const data = docSnap.data();
      statusBtn.textContent = data.status;
      copiesSpan.textContent = data.availableCopies;
      // updAte the span inside returnBtn to show availableCopies
      //returnBtn.querySelector('span').textContent=data.availableCopies;
      //borrowBtn.querySelector('span').textContent=data.availableCopies;
      updateStatusColor(statusBtn);
    }
  });


/*---------------------
=== borrow books ===
-------------------------*/ 

  // borrow books
  borrowBtn.addEventListener("click", async () => {
    const bookData = (await getDoc(bookRef)).data();
    console.log("book object- "  + bookData.title)
    if (bookData.availableCopies > 0) {
      // Borrow book
      await updateDoc(bookRef, { 
        availableCopies: increment(-1) 
        // copiesSpan.textContent = book.availableCopies;
      });

      addInfo(bookId, bookData);
      if (bookData.availableCopies - 1 == 0) {
        await updateDoc(bookRef, { status: "Unavailable" });
      }
    }
  });



}

 function updateStatusColor(button) {
  if (button.textContent === "Available" ||button.textContent === "available") {
    button.style.backgroundColor = "#A8CEB5";
    button.style.color = "black";
  } else if (button.textContent === "Unavailable") {
    button.style.backgroundColor = "#F0E7B3";
    button.style.color = "black";
  } else if (button.textContent === "Overdue") {
    button.style.backgroundColor = "#DAA9A9";
    button.style.color = "black";
  }
}


/*---------------------
=== search for books ===
-------------------------*/ 

// functionality for search 
document.addEventListener('DOMContentLoaded',()=>{
  const form = document.querySelector('form');
  const searchInput = document.querySelector("#search-i");
  const gridContainer =document.querySelector(".main-books");
  form.addEventListener('submit',e=> e.preventDefault()
    // Prevent page reload on submit
    );
  //onst books = itemList.getElementsByTagName('div');

  searchInput.addEventListener('input',()=>{
    const filter = searchInput.value.toLowerCase();
    const gridItems = Array.from(gridContainer.querySelectorAll('.book-card'));

    gridItems.forEach(item=>{
      //const itemText = item.textContent.toLowerCase();
      const title = item.querySelector('h3')?.textContent.toLowerCase() || "";
      const author = item.querySelector('p')?.textContent.toLowerCase() || "";
      item.style.display = title.includes(filter) || author.includes(filter)? "": 'none';
    });
  } )
})


/*--------------------------
=== sort books by author ===
-------------------------*/ 
  // function to sort books by author
  function sortByAuthor(){
    const cards = Array.from(bookContainer.querySelectorAll(".book-card"))
    .filter(card =>card.style.display !=="none");

    cards.sort((a,b)=>{
      const authorA = (a.dataset.author || a.querySelector(".author")?.textContent || "").trim();
      const authorB = (b.dataset.author || b.querySelector(".author")?.textContent || "").trim();
      return authorA.localeCompare(authorB, undefined,{sensitivity:"base",ignorePunctuation:true});
    });
    bookContainer.innerHTML ="";
    cards.forEach((card) => bookContainer.appendChild(card));
    //console.log("fnction works")
  }

const sortBut = document.querySelector("#but3")
document.addEventListener("DOMContentLoaded",()=>{
    if(sortBut){
      sortBut.addEventListener("click",sortByAuthor);
    }
   // document.querySelector("#but3").addEventListener("click",sortByAuthor);
  })


/*----------------------------
=== add book info to user ===
-----------------------------*/ 

async function addInfo(bookId, book) {
  try {
    const user =auth.currentUser;
    if(!user){
      console.warn("no user is signd in.");
      return;
    }
    // Reference to the user's book-History subcollection
    const userDocRef = doc(db, "user", user.uid);
    const bookHistoryDocRef = doc(userDocRef, "book-History", bookId); // <-- use same ID as main books collection

    await setDoc(bookHistoryDocRef, {
      author: book.author,
      title: book.title,
      genre: book.genre,
      isbn: book.isbn,
     // borrowedAt: new Date().toISOString(), // optional: timestamp
    });

    //console.log(`Book ${bookId} added to user's book-History`);
  } catch (error) {
    console.error("Error adding book:", error.message);
  }
}

// Load books on page load
//document.addEventListener("DOMContentLoaded", loadBooks);

//await addInfo();
//await loadBooks();
window.addEventListener("DOMContentLoaded", async () => {
  await loadBooks();   // build cards
  await loadGenres();  // then build genre filters
});

/*
testing 
student 
Pepper Wesley
pepper@gmail.com
7890456
*/ 



// function tp filter by genre
/*

document.addEventListener("DOMContentLoaded",()=>{
  const checkboxes = document.querySelectorAll("#checkbox");
  const gridContainer = document.querySelector(".main-books");

  checkboxes.forEach(checkbox =>{
    checkbox.addEventListener("change",()=>{
      filterBookByGenre();
    })
  })
  function filterBookByGenre(){
    const selectedgenre = Array.from(checkboxes)
    .filter(cb => cb.checked)
    .map(cb=>cb.value.toLowerCase());

    const bookcards = gridContainer.querySelectorAll(".book-card");
    
    bookcards.forEach(card => {
      const genre = card.dataset.genre;
      if(selectedgenre.length == 0 || selectedgenre.includes(genre)){
        card.style.display = "";
      }
      else{
        card.style.display = "none";
      }
    })
  }
  const genreSelect = document.querySelector("#genre-filter");
document.addEventListener("DOMContentLoaded",()=>{
  if(genreSelect){
    genreSelect.addEventListener("click",filterBookByGenre)
  }
})
})



*/