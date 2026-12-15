import { FilesetResolver, GestureRecognizer } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";

const video = document.querySelector("#webcam");
const startBtn = document.querySelector("#startBtn");
const stopBtn = document.querySelector("#stopBtn");
const statusEl = document.querySelector("#status");
const placeholder = document.querySelector("#placeholder");
const duration = document.querySelector("#duration");
const durationValue = document.querySelector("#durationValue");
const gestureName = document.querySelector("#gestureName");
const gestureHint = document.querySelector("#gestureHint");
const progressBar = document.querySelector("#progressBar");
const progressText = document.querySelector("#progressText");
const progressHint = document.querySelector("#progressHint");
const actionTitle = document.querySelector("#actionTitle");
const actionMessage = document.querySelector("#actionMessage");
const actionIcon = document.querySelector("#actionIcon");

let recognizer = null;
let stream = null;
let running = false;
let lastVideoTime = -1;
let heldCategory = "";
let holdStartedAt = 0;
let activatedCategory = "";
let animationId = null;

const labels = {
  Thumb_Up: "Thumbs Up",
  Victory: "Peace Sign",
  Open_Palm: "Open Palm",
  Closed_Fist: "Closed Fist"
};

duration.addEventListener("input", () => {
  durationValue.textContent = duration.value;
  resetHold();
});

function resetHold() {
  heldCategory = "";
  holdStartedAt = 0;
  activatedCategory = "";
  progressBar.style.width = "0%";
  progressText.textContent = "0%";
  progressHint.textContent = "Hold a recognised gesture to begin.";
  actionTitle.textContent = "Ready when you are";
  actionMessage.textContent = "Your activation result will appear here.";
  actionIcon.textContent = "✦";
}

async function createRecognizer() {
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
  );
  return GestureRecognizer.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task",
      delegate: "CPU"
    },
    runningMode: "VIDEO",
    numHands: 1
  });
}

async function startCamera() {
  try {
    statusEl.textContent = "Loading gesture model…";
    startBtn.disabled = true;
    recognizer = await createRecognizer();
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    });
    video.srcObject = stream;
    await video.play();
    running = true;
    placeholder.hidden = true;
    document.querySelector(".video-wrap").classList.add("active");
    statusEl.textContent = "Camera active";
    startBtn.disabled = true;
    stopBtn.disabled = false;
    resetHold();
    detectLoop();
  } catch (error) {
    console.error(error);
    statusEl.textContent = "Unable to start camera";
    gestureHint.textContent = error.message || "Please allow camera access and use HTTPS.";
    startBtn.disabled = false;
    if (stream) stream.getTracks().forEach(track => track.stop());
  }
}

function stopCamera() {
  running = false;
  if (animationId) cancelAnimationFrame(animationId);
  if (stream) stream.getTracks().forEach(track => track.stop());
  stream = null;
  video.srcObject = null;
  if (recognizer) recognizer.close();
  recognizer = null;
  placeholder.hidden = false;
  document.querySelector(".video-wrap").classList.remove("active");
  statusEl.textContent = "Camera not started";
  startBtn.disabled = false;
  stopBtn.disabled = true;
  gestureName.textContent = "Waiting…";
  gestureHint.textContent = "Start the camera and show one hand.";
  resetHold();
}

function detectLoop() {
  if (!running || !recognizer) return;
  if (video.currentTime !== lastVideoTime) {
    lastVideoTime = video.currentTime;
    const result = recognizer.recognizeForVideo(video, performance.now());
    const topGesture = result.gestures?.[0]?.[0];
    if (topGesture && topGesture.categoryName !== "None" && topGesture.score >= 0.55) {
      updateGesture(topGesture.categoryName);
    } else {
      updateGesture("");
    }
  }
  animationId = requestAnimationFrame(detectLoop);
}

function updateGesture(category) {
  if (!category || !labels[category]) {
    gestureName.textContent = "No gesture detected";
    gestureHint.textContent = "Show one clear supported hand gesture.";
    resetHold();
    return;
  }
  gestureName.textContent = labels[category];
  gestureHint.textContent = "Keep the same gesture steady.";
  if (category !== heldCategory) {
    heldCategory = category;
    holdStartedAt = performance.now();
    activatedCategory = "";
    actionTitle.textContent = "Gesture detected";
    actionMessage.textContent = "Keep holding to activate.";
    actionIcon.textContent = "◉";
  }
  const requiredMs = Number(duration.value) * 1000;
  const elapsed = performance.now() - holdStartedAt;
  const percent = Math.min(100, Math.round((elapsed / requiredMs) * 100));
  progressBar.style.width = `${percent}%`;
  progressText.textContent = `${percent}%`;
  progressHint.textContent = `${Math.min(Number(duration.value), elapsed / 1000).toFixed(1)} / ${duration.value} seconds`;
  if (percent >= 100 && activatedCategory !== category) {
    activatedCategory = category;
    actionTitle.textContent = "Shortcut Activated!";
    actionMessage.textContent = `${labels[category]} was held for ${duration.value} seconds.`;
    actionIcon.textContent = "✓";
    progressHint.textContent = "Activation complete. Change or release the gesture to reset.";
  }
}

startBtn.addEventListener("click", startCamera);
stopBtn.addEventListener("click", stopCamera);
window.addEventListener("beforeunload", () => {
  if (stream) stream.getTracks().forEach(track => track.stop());
});
