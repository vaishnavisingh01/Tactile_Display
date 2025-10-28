if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('service-worker.js')
    .then(() => console.log('Service Worker Registered!'))
    .catch(error => console.log('Service Worker Error:', error));
}

const voiceBtn = document.getElementById("voice-btn");
const speakText = document.querySelector(".mic-section p");
const speechOutput = document.getElementById("speech-output");

// Setup speech recognition
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();

recognition.lang = "en-US";
recognition.interimResults = false;

// Start recognition
voiceBtn.addEventListener("click", () => {
  speakText.textContent = "Recognizing...";
  recognition.start();
});

recognition.onresult = (event) => {
  const speechText = event.results[0][0].transcript;
  speechOutput.textContent = speechText;
  document.getElementById("spoken-text").textContent = `You said: "${speechText}"`;
  generateImage(speechText);
};

recognition.onend = () => {
  speakText.textContent = "Speak";
};

async function generateImage(prompt) {
  speakText.textContent = "Generating Image...";
  document.getElementById("spinner").style.display = "block";

  try {
    const response = await fetch("http://127.0.0.1:5000/generate-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt })
    });

    const data = await response.json();

    if (data.image_base64) {
      // Show image on screen
      document.getElementById("image-container").innerHTML = `
        <img src="data:image/png;base64,${data.image_base64}" alt="Generated Image" style="max-width: 100%;" />
      `;

      // Optionally convert to dot matrix if you want
      // await convertToDotMatrix(data.image_base64);
    } else {
      alert("Image generation failed:\n" + (data.details || data.error || "Unknown error from backend."));
    }
  } catch (error) {
    alert("Network error. Is the backend running?");
    console.error("Image fetch error:", error);
  }

  document.getElementById("spinner").style.display = "none";
  speakText.textContent = "Speak";
}


async function convertToDotMatrix(imageBase64) {
  try {
    const response = await fetch("http://127.0.0.1:5000/convert-dot-matrix", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image_base64: imageBase64 })
    });

    const data = await response.json();

    document.getElementById("image-container").innerHTML =
      `<pre style="font-size: 6px; line-height: 6px; white-space: pre-wrap; font-family: monospace;">
${data.dotMatrix}</pre>`;
  } catch (error) {
    console.error("Dot matrix conversion error:", error);
  }
}
