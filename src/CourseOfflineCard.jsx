import React, { useState, useEffect } from 'react';

const openDB = () => {
  return new Promise((resolve, reject) => {
    let request = indexedDB.open("CourseOfflineStore", 1);
    request.onupgradeneeded = (event) => {
      let db = event.target.result;
      if (!db.objectStoreNames.contains("downloaded_courses")) {
        db.createObjectStore("downloaded_courses", { keyPath: "id" });
      }
    };
    request.onsuccess = (event) => resolve(event.target.result);
    request.onerror = (event) => reject(event.target.error);
  });
};

export default function CourseOfflineCard() {
  const [isAvailableOffline, setIsAvailableOffline] = useState(false);
  const [courseImage, setCourseImage] = useState("https://picsum.photos/300/150");

  const courseId = "course_react_101";
  const courseTitle = "React JS Tutorial for Beginners";
  const courseText = "React ek popular JavaScript library hai jo user interfaces banane ke kaam aati hai. Component-based architecture iska sabse bada fayda hai.";

  useEffect(() => {
    const checkOfflineStatus = async () => {
      try {
        let db = await openDB();
        let transaction = db.transaction("downloaded_courses", "readonly");
        let store = transaction.objectStore("downloaded_courses");
        let request = store.get(courseId);

        request.onsuccess = () => {
          if (request.result) {
            setIsAvailableOffline(true);
            if (!navigator.onLine && request.result.image) {
              setCourseImage(request.result.image);
            }
          }
        };
      } catch (error) {
        console.error("DB check failed:", error);
      }
    };
    checkOfflineStatus();
  }, [courseId]);

  const imageUrlToBase64 = async (url) => {
    try {
      let response = await fetch(url);
      let blob = await response.blob();
      return new Promise((resolve, reject) => {
        let reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error("Image fetch error:", error);
      return null;
    }
  };

  const handleDownload = async () => {
    alert("Downloading course assets (Text & Images)...");
    const imageBase64 = await imageUrlToBase64(courseImage);

    try {
      let db = await openDB();
      let transaction = db.transaction("downloaded_courses", "readwrite");
      let store = transaction.objectStore("downloaded_courses");

      store.put({
        id: courseId,
        title: courseTitle,
        text: courseText,
        image: imageBase64,
        savedAt: new Date().toLocaleDateString()
      });

      transaction.oncomplete = () => {
        alert("Course content successfully saved offline!");
        setIsAvailableOffline(true);
      };
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  return (
    <div style={{ border: '1px solid #ccc', padding: '20px', margin: '20px', borderRadius: '8px', maxWidth: '400px', fontFamily: 'sans-serif', background: 'white', color: '#333' }}>
      <h2>{courseTitle}</h2>
      
      {isAvailableOffline && (
        <span style={{ display: 'inline-block', backgroundColor: '#28a745', color: 'white', padding: '5px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', marginBottom: '10px' }}>
          ✓ Available Offline
        </span>
      )}

      <p style={{ marginTop: '15px' }}>{courseText}</p>

      <div style={{ textAlign: 'center', margin: '10px 0' }}>
        <img src={courseImage} alt="React Architecture" style={{ maxWidth: '100%', borderRadius: '4px' }} />
      </div>

      <div style={{ background: '#eee', padding: '20px', textAlign: 'center', margin: '10px 0', color: '#666' }}>
        [Video Content - Not available offline]
      </div>

      <button 
        onClick={handleDownload} 
        style={{ backgroundColor: '#007bff', color: 'white', padding: '10px', border: 'none', borderRadius: '5px', cursor: 'pointer', width: '100%', marginTop: '10px', fontWeight: 'bold' }}
      >
        Download Course Material
      </button>
    </div>
  );
}