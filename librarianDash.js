import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { getFirestore, 
  collection, 
  addDoc, 
  getDocs,
  deleteDoc,
  doc,
  getDoc,
updateDoc } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";

// Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyDsJQxkJ0Mo1LafoTUS3X4IgVIiylfJRvc",
  authDomain: "library-management-syste-48122.firebaseapp.com",
  projectId: "library-management-syste-48122",
  storageBucket: "library-management-syste-48122.firebasestorage.app",
  messagingSenderId: "266018337075",
  appId: "1:266018337075:web:3a19545a61fc6daf214e46",
  measurementId: "G-6RJ84H6Y9D"
};

// Initialize Firebase + Firestore
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Select important elements
const addBookBtn = document.querySelector(".sec4-right button");
const titleInput = document.querySelector(".sec4-right input[placeholder='Book Title']");
const authorInput = document.querySelector(".sec4-right input[placeholder='Author Name']");
const isbnInput = document.querySelector(".sec4-right input[placeholder='978-...']");
const genreInput = document.querySelector(".sec4-right input[placeholder='Fiction, Sci-Fi...']");
const totalCopiesInput = document.querySelector(".sec4-right input[placeholder = 'Total Copies']")
const table = document.querySelector(".sec4-left table");


// Load all existing books from Firestore when page loads
window.addEventListener("DOMContentLoaded", getBooksFromFirestore);

/*---------------------------
=== add books to firestore===
-----------------------------*/

// Add book (Firestore + Table)
addBookBtn.addEventListener("click", async () => {
  const title = titleInput.value.trim();
  const author = authorInput.value.trim();
  const isbn = isbnInput.value.trim();
  const genre = genreInput.value.trim();
  const totalCopies = totalCopiesInput.value.trim();
  const availableCopies = totalCopies;
  if (!title || !author) {
    alert("Please fill in at least the Title and Author fields.");
    return;
  }

  try {
    // Add to Firestore
    const docRef = await addDoc(collection(db, "books"), {
      title: title,
      author: author,
      isbn: isbn,
      genre: genre,
      totalCopies:totalCopies,
      availableCopies:availableCopies,
      status: "Available"
    });

    // Add to table UI
    addBookToTable({ 
      id:docRef.id,
      title, 
      author, 
      status: "Available" ,
      availableCopies
    });

    // Clear inputs
    titleInput.value = "";
    authorInput.value = "";
    isbnInput.value = "";
    genreInput.value = "";
    totalCopiesInput.value ="";

    alert("✅ Book added successfully!");
  } catch (error) {
    console.error("Error adding book:", error);
    alert("❌ Failed to add book: " + error.message);
  }
});

/*---------------------------
=== add books to html===
-----------------------------*/


let currentBookId = null;

// Function: Add one book to the HTML table
function addBookToTable(book) {
  let thead = table.querySelector("thead");
  if(!thead){
    thead = document.createElement("thead");
  
    thead.innerHTML = `
      <tr>
        <th>Title</th>
        <th>author</th>
        <th>ISBN</th>
        <th>Genre</th>
        <th>Status</th>
        <th>Available Copies</th>
        <th>Total Copies</th>
        <th>Action</th>
      </tr>
    `;
    table.appendChild(thead);
    }

  const newRow = document.createElement("tr");
  newRow.dataset.id = book.id;

  newRow.innerHTML = `
      <td><p>${book.title}</p></td>
      <td><p>${book.author}</p></td>
      <td><p>${book.isbn}</p></td>
      <td><p>${book.genre}</p></td>
      <td><button class="status-btn">${book.status}</button></td>
      <td><p>${book.availableCopies}</p></td>
      <td><p>${book.totalCopies}</p></td>
      <td>
          <div class="action-but">
              <button class="edit-btn"><span class="glyphicon glyphicon-pencil"></span></button>
              <button class="delete-btn"><span class="glyphicon glyphicon-trash"></span></button>
          </div>
      </td>
  `;
  table.appendChild(newRow);

  const deleteBtn = newRow.querySelector(".delete-btn");
  deleteBtn.addEventListener("click",async()=>{
    const bookId = newRow.dataset.id;
    const confirmDelete = confirm(`Delete "${book.title}"?`);
    if(!confirmDelete) {
      return
    }
    try{
      await deleteBook(bookId);
      newRow.remove();
      console.log("deleted from firebase")
    } catch(err){
      console.error("failed to delete",err)
    }
  })

  //attachButtonEvents();

  /*---------------------------
=== Edit book info on admin dashboar===
-----------------------------*/
  // Modal elements

const editBtn = newRow.querySelector(".edit-btn");
// Show modal when clicking edit
editBtn.addEventListener("click", async () => {
  currentBookId = book.id;
  const bookRef = doc(db, "books", currentBookId);
 //const currentBookId  = newRow.dataset.id;
  //if(!currentBookId){
    //console.error("book id misssing, cannot edit");
   // return
 // }

  try{
    const bookSnap = await getDoc(bookRef);

    if(bookSnap.exists()){
      const bookData = bookSnap.data();
      //openEditPopup(currentBookId,bookData);
      editTitle.value = bookData.title;
      editAuthor.value = bookData.author;
      editISBN.value =bookData.isbn;
      editGenre.value = bookData.genre;
      editTotal.value = bookData.totalCopies;
      editAvailable.value = bookData.availableCopies;

      editModal.style.display = "block";
    }
    else{
      console.error("book not found")
    }
  }catch(err){
    console.log("error loading book for edit",err)
  }
  
 
});




newRow.dataset.id=book.id;
// Save button updates Firestore
saveEdit.addEventListener("click", async () => {
  const bookRef = doc(db, "books", currentBookId);
  await updateDoc(bookRef, {
    title: editTitle.value,
    author: editAuthor.value,
    isbn:editISBN.value,
    genre: editGenre.value,
    totalCopies: parseInt(editTotal.value),
    availableCopies: parseInt(editAvailable.value),
  });
  editModal.style.display = "none";
  getBooksFromFirestore(); // reload table
});
}
const editModal = document.getElementById("editModal");
const editTitle = document.getElementById("edit-title");
const editAuthor = document.getElementById("edit-author");
const editISBN = document.getElementById("edit-isbn");
const editGenre = document.getElementById("edit-genre");
const editTotal = document.getElementById("edit-total");
const editAvailable = document.getElementById("edit-available");
const saveEdit = document.getElementById("saveEdit");

const closeEdit = document.getElementById("closeEdit");



// Close modal
closeEdit.addEventListener("click", () => {
  editModal.style.display = "none";
});




/*---------------------------
=== diplay books on html===
-----------------------------*/
// Function: Get all books from Firestore and display in table
async function getBooksFromFirestore() {
  try {
    const snapshot = await getDocs(collection(db, "books"));
    table.innerHTML ="";

    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      addBookToTable({
        id:docSnap.id,
        title: data.title,
        author: data.author,
        isbn:data.isbn,
        genre:data.genre,
        status: data.status || "available",
        availableCopies:data.availableCopies,
        totalCopies:data.totalCopies
      });
    })
  } catch (error) {
    console.error("Error loading books:", error);
  }
}

// 🔹 Function: Handle delete + status toggle
function attachButtonEvents() {
  
  const statusButtons = document.querySelectorAll(".status-btn");
  // Toggle status
  statusButtons.forEach(btn => {
    updateStatusColor(btn);
    btn.onclick = () => {
      if (btn.textContent === "available") {
       btn.textContent = "Borrowed";
       //btn.style.background = "orange";
      } else if (btn.textContent === "Borrowed") {
        btn.textContent = "Overdue";
       // btn.style.background = "red";
      } else {
        btn.textContent = "Available";
        //btn.style.background = "green";
      }
      updateStatusColor(btn);
    };
  });
}


/*---------------------------
=== delete books on html===
-----------------------------*/


async function deleteBook(docID){
  //const docRef = 
  try{
    await deleteDoc(doc(db,"books",docID))
    console.log("deleted")
    
    //addBookToTable();
  }
  catch (error) {
    console.error("Error adding book:", error.message);
    alert("❌ Failed to delete book.");
  }
  
}


function updateStatusColor(button) {
  if (button.textContent === "Available" ||button.textContent === "available") {
    button.style.backgroundColor = "#A8CEB5";
    button.style.color = "black";
  } else if (button.textContent === "Borrowed") {
    button.style.backgroundColor = "#F0E7B3";
    button.style.color = "black";
  } else if (button.textContent === "Overdue") {
    button.style.backgroundColor = "#DAA9A9";
    button.style.color = "black";
  }
}




