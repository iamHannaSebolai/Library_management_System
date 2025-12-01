// Import the functions you need from the SDKs you need
import {initializeApp} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import {collection, addDoc, getFirestore, getDocs} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";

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
//const auth = getAuth(app);
const db =getFirestore(app);

document.getElementById("book-but").addEventListener("click",addBook)
async function addBook(){
    const title = document.getElementById("title").value;
    const author = document.getElementById("autor").value;
    const isbn = document.getElementById("ISBN").value;
    const genre = document.getElementById("genre").value;
    const TotalCopies = document.getElementById("TotalCopies").value;

    await addDoc(collection(db,"books"),{
        author:author,
        title:title,
        isbn:isbn,
        genre:genre,
        TotalCopies:TotalCopies,
        availableCopies:TotalCopies
    })

    alert("Book added succesfully");
}

async function getBooks(){
    try{
        const firebaseBooks = await getDocs(collection(db,"books"));
        //console.log(firebaseBooks);
        const book = [];
        firebaseBooks.forEach(doc => {
            book.push({
                id:doc.id,
                ...doc.data()
            })
            
        });

        console.log(book);
    }
    catch{

    }
}
getBooks()



