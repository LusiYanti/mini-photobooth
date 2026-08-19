"use client";

import { useEffect, useRef, useState } from "react";

export default function BoothPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [cameraError, setCameraError] = useState("");
  const [countdown, setCountdown] = useState<number | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [isTakingPhotos, setIsTakingPhotos] = useState(false);
  const [photostrip, setPhotostrip] = useState<string | null>(null);
  const [template, setTemplate] = useState("classic");
  const [caption, setCaption] = useState("");
  const [filter, setFilter] = useState("normal");
  const [retakingIndex, setRetakingIndex] = useState<number | null>(null);

  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error(error);
        setCameraError("Kamera tidak dapat diakses.");
      }
    }

    startCamera();
  }, []);

  useEffect(() => {
  if (photos.length === 4) {
    createPhotostrip();
  }
}, [photos]);

  function capturePhoto() {
  if (!videoRef.current || !canvasRef.current) return null;

  const video = videoRef.current;
  const canvas = canvasRef.current;

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const context = canvas.getContext("2d");

  if (!context) return null;

  // Mirror hasil foto seperti live camera
  context.save();
  context.translate(canvas.width, 0);
  context.scale(-1, 1);

  // Terapkan filter ke foto
  if (filter === "soft") {
    context.filter = "brightness(1.08) contrast(0.9) saturate(0.8)";
  } else if (filter === "bw") {
    context.filter = "grayscale(1)";
  } else if (filter === "warm") {
    context.filter = "sepia(0.3) saturate(1.3) brightness(1.05)";
  } else {
    context.filter = "none";
  }

  context.drawImage(
    video,
    0,
    0,
    canvas.width,
    canvas.height
  );

  context.restore();

  return canvas.toDataURL("image/png");
}

  function wait(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function startPhotobooth() {
    if (isTakingPhotos) return;

    setPhotos([]);
    setIsTakingPhotos(true);

    const newPhotos: string[] = [];

    for (let i = 0; i < 4; i++) {
      for (let count = 3; count > 0; count--) {
        setCountdown(count);
        await wait(1000);
      }

      setCountdown(null);

      const photo = capturePhoto();

      if (photo) {
        newPhotos.push(photo);
        setPhotos([...newPhotos]);
      }

      await wait(1000);
    }

    setIsTakingPhotos(false);
    createPhotostrip();
  }

  function retake() {
    setPhotos([]);
  }

  function createPhotostrip() {
  if (photos.length !== 4) return;

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) return;

  const photoWidth = 600;
  const photoHeight = 450;
  const padding = 40;
  const gap = 20;
  const bottomSpace = 120;
  
  // Extra space untuk dekorasi tema
  const topSpace =
  template === "pink"
    ? 180
    : template === "blue"
    ? 80
    : template === "kawaii"
    ? 140
    : padding;

  canvas.width = photoWidth + padding * 2;
  canvas.height =
    topSpace +
    (photoHeight * 4) +
    (gap * 3) +
    bottomSpace;

  // Background
  let backgroundColor = "#ffffff";
  let footerColor = "#ffffff";
  let textColor = "#111111";

if (template === "pink") {
  backgroundColor = "#fce7f3";
  footerColor = "#fbcfe8";
  textColor = "#db2777";
}

if (template === "blue") {
  backgroundColor = "#eff6ff";
  footerColor = "#dbeafe";
  textColor = "#2563eb";
}

if (template === "kawaii") {
  backgroundColor = "#f3e8ff";
  footerColor = "#e9d5ff";
  textColor = "#000000";
}

context.fillStyle = backgroundColor;
context.fillRect(
  0,
  0,
  canvas.width,
  canvas.height
);
// 💙 Blue wallpaper pattern
if (template === "blue") {
  context.fillStyle = "#bfdbfe";
  context.font = "24px sans-serif";
  context.textAlign = "center";

  for (let x = 20; x < canvas.width; x += 80) {
    for (let y = 20; y < canvas.height; y += 80) {
      context.fillText("✦", x, y);
    }
  }
}
  let loaded = 0;

  photos.forEach((photo, index) => {
    const image = new Image();

    image.onload = () => {
        const y = topSpace + index * (photoHeight + gap);

      if (template === "pink") {
  context.save();

  context.beginPath();

  context.ellipse(
    canvas.width / 2,
    y + photoHeight / 2,
    photoWidth / 2,
    photoHeight / 2,
    0,
    0,
    Math.PI * 2
  );

  context.clip();

  context.drawImage(
    image,
    padding,
    y,
    photoWidth,
    photoHeight
  );

  context.restore();
} else {
  context.drawImage(
    image,
    padding,
    y,
    photoWidth,
    photoHeight
  );
}

      loaded++;

      if (loaded === 4) {
  // 🧸 Kawaii decoration
    if (template === "kawaii") {
      context.fillStyle = "#9333ea";
      context.font = "70px sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";

      context.fillText(
      "🧸 ♡ ✦ 💜 ✦ ♡ 🧸",
      canvas.width / 2,
      70
    );
    }
  //blue decoration
    if (template === "blue") {
      context.fillStyle = "#2563eb";
      context.font = "45px sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";

      context.fillText(
      "✦  ✧  ✦",
      canvas.width / 2,
      40
      );
    }
    // 🎀 Ribbon Pink
    if (template === "pink") {
      context.font = "140px sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";

      context.fillText(
      "🎀",
      canvas.width / 2,
     90
    );
    }

  context.fillStyle = textColor;
  context.font = "bold 32px sans-serif";
  context.textAlign = "center";

    context.fillText(
    caption || "LUMI BOOTH ♡",
    canvas.width / 2,
    canvas.height - 65

      );

        if (template === "pink") {
          context.font = "28px sans-serif";
          context.fillText("♡ ♡ ♡", canvas.width / 2, canvas.height - 10);
        }

        if (template === "blue") {
          context.font = "28px sans-serif";
          context.fillText("✦ ✦ ✦", canvas.width / 2, canvas.height - 10);
        }

        if (template === "kawaii") {
          context.font = "28px sans-serif";
          context.fillText("🎀 ♡ 🧸 ♡ 🎀", canvas.width / 2, canvas.height - 10);
        }

        context.fillStyle = "#6b7280";
        context.font = "18px sans-serif";

        context.fillText(
          new Date().toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          }),
          canvas.width / 2,
          canvas.height - 30
        );

        setPhotostrip(canvas.toDataURL("image/png"));
      }
    };

    image.src = photo;
  });
}
async function retakePhoto(index: number) {
  setRetakingIndex(index);

  // Countdown
  for (let count = 3; count > 0; count--) {
    setCountdown(count);
    await wait(1000);
  }

  setCountdown(null);

  const newPhoto = capturePhoto();

  if (newPhoto) {
    setPhotos((currentPhotos) => {
      const updatedPhotos = [...currentPhotos];
      updatedPhotos[index] = newPhoto;
      return updatedPhotos;
    });
  }

  setRetakingIndex(null);
}
  return (
    <main className="min-h-screen bg-pink-50 px-6 py-10">
      <div className="mx-auto flex max-w-5xl flex-col items-center">

        <h1 className="mb-6 text-4xl font-bold text-pink-500">
          Lumi Booth 📸
        </h1>

        <div className={`relative w-full max-w-2xl overflow-hidden rounded-3xl shadow-xl ${
        template === "pink"
        ? "bg-pink-300"
        : template === "blue"
        ? "bg-blue-200"
        : template === "kawaii"
        ? "bg-purple-200"
        : "bg-black"
        }`}
        >
      

      {template === "blue" && (
      <div
      className="pointer-events-none absolute inset-0 opacity-40"
      style={{
        backgroundImage: `
          radial-gradient(circle at 20px 20px, white 2px, transparent 3px),
          radial-gradient(circle at 60px 60px, white 2px, transparent 3px)
        `,
        backgroundSize: "80px 80px",
        }}
        />
        )}

        {template === "kawaii" && (
        <div className="pointer-events-none absolute inset-0">
          <span className="absolute left-4 top-4 text-3xl">🧸</span>
          <span className="absolute right-4 top-5 text-2xl">♡</span>
          <span className="absolute bottom-4 left-5 text-2xl">✦</span>
          <span className="absolute bottom-4 right-5 text-3xl">🧸</span>
        </div>
        )}

          {cameraError ? (
          <p className="p-10 text-center text-white">
          {cameraError}
          </p>    
          ) : (
          <div
          className={
          template === "pink"
            ? "mx-auto my-8 aspect-[4/3] w-[85%] overflow-hidden rounded-[50%]"
            : template === "blue"
            ? "mx-auto my-8 w-[90%] overflow-hidden rounded-2xl"
            : template === "kawaii"
            ? "mx-auto my-8 w-[88%] overflow-hidden rounded-3xl"
          : "w-full"
            }
          >

          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="h-full w-full object-cover scale-x-[-1]"
            style={{
              filter:
                filter === "soft"
                  ? "brightness(1.08) contrast(0.9) saturate(0.8)"
                : filter === "bw"
                  ? "grayscale(1)"
                : filter === "warm"
                  ? "sepia(0.3) saturate(1.3) brightness(1.05)"
                : "none",
            }}
          />
          </div>
          )}
           
          {template === "classic" && (
          <div className="pointer-events-none absolute inset-0 border-[12px] border-white rounded-3xl">
          </div>      
          )}

          {countdown !== null && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-9xl font-bold text-white drop-shadow-lg">
                {countdown}
              </span>
            </div>
          )}

        </div>

        <canvas ref={canvasRef} className="hidden" />
        
        {!isTakingPhotos && photos.length === 0 && (
        <div className="mt-8 w-full max-w-2xl">

          <div className="mb-8">
            <label
            htmlFor="caption"
            className="mb-2 block text-center text-xl font-bold text-gray-700"
            >
            Add a caption ♡
            </label>

          <input
          id="caption"
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Best Day Ever ♡"
          maxLength={30}
          className="w-full rounded-2xl border-2 border-gray-200 bg-white px-5 py-4 text-center text-gray-700 outline-none transition focus:border-pink-400"
          />

          <p className="mt-2 text-center text-sm text-gray-400">
          {caption.length}/30
          </p>
        </div>
          
        <h2 className="mb-4 text-center text-xl font-bold text-gray-700">
          Choose your frame ♡
        </h2>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <button
          onClick={() => setTemplate("classic")}
          className={`rounded-2xl border-2 p-4 transition ${
          template === "classic"
            ? "border-pink-500 bg-white shadow-md"
            : "border-gray-200 bg-white"
          }`}
        >
        <div className="text-3xl">🤍</div>
        <p className="mt-2 font-semibold">Classic</p>
        </button>

          <button
              onClick={() => setTemplate("pink")}
              className={`rounded-2xl border-2 p-4 transition ${
              template === "pink"
                ? "border-pink-500 bg-pink-100 shadow-md"
                : "border-gray-200 bg-white"
              }`}
          >
          <div className="text-3xl">🎀</div>
          <p className="mt-2 font-semibold">Pink</p>
          </button>

              <button
              onClick={() => setTemplate("blue")}
              className={`rounded-2xl border-2 p-4 transition ${
              template === "blue"
              ? "border-blue-400 bg-blue-100 shadow-md"
              : "border-gray-200 bg-white"
              }`}
              >
              <div className="text-3xl">💙</div>
              <p className="mt-2 font-semibold">Blue</p>
              </button>

              <button
              onClick={() => setTemplate("kawaii")}
              className={`rounded-2xl border-2 p-4 transition ${
              template === "kawaii"
              ? "border-purple-400 bg-purple-100 shadow-md"
              : "border-gray-200 bg-white"
              }`}
              >
              <div className="text-3xl">🧸</div>
              <p className="mt-2 font-semibold">Kawaii</p>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">

           <button
            onClick={() => setFilter("normal")}
            className={`rounded-2xl border-2 p-4 transition ${
            filter === "normal"
              ? "border-pink-500 bg-white shadow-md"
              : "border-gray-200 bg-white"
            }`}
          >
          <div className="text-3xl">✨</div>
          <p className="mt-2 font-semibold">Normal</p>
          </button>

          <button
          onClick={() => setFilter("soft")}
          className={`rounded-2xl border-2 p-4 transition ${
          filter === "soft"
            ? "border-pink-500 bg-pink-100 shadow-md"
            : "border-gray-200 bg-white"
         }`}
           >
          <div className="text-3xl">🌸</div>
          <p className="mt-2 font-semibold">Soft</p>
        </button>

        <button
        onClick={() => setFilter("bw")}
        className={`rounded-2xl border-2 p-4 transition ${
        filter === "bw"
          ? "border-gray-700 bg-gray-100 shadow-md"
          : "border-gray-200 bg-white"
        }`}
        >
        <div className="text-3xl">🖤</div>
        <p className="mt-2 font-semibold">B&W</p>
        </button>

        <button
        onClick={() => setFilter("warm")}
        className={`rounded-2xl border-2 p-4 transition ${
        filter === "warm"
          ? "border-orange-400 bg-orange-100 shadow-md"
          : "border-gray-200 bg-white"
        }`}
        >
        <div className="text-3xl">🌅</div>
        <p className="mt-2 font-semibold">Warm</p>
      </button>

      </div>
    </div>
          
        )}

        {!isTakingPhotos && photos.length === 0 && (
          <button
            onClick={startPhotobooth}
            className="mt-8 rounded-full bg-pink-500 px-10 py-4 text-lg font-semibold text-white shadow-lg transition hover:bg-pink-600"
          >
            Start Photobooth 📸
          </button>
        )}

       {isTakingPhotos && photos.length < 4 && (
      <p className="mt-6 text-lg font-semibold text-gray-700">
        Photo {photos.length + 1} of 4 📸
      </p>
      )}

        {photos.length > 0 && (
          <div className="mt-10 w-full max-w-4xl">

            <h2 className="mb-5 text-center text-2xl font-bold text-gray-700">
              Your Photos ♡
            </h2>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {photos.map((photo, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-2xl bg-white p-2 shadow-lg"
                >
                  <img
                    src={photo}
                    alt={`Photo ${index + 1}`}
                    className="w-full rounded-xl"
                  />

                  <button
                  onClick={() => retakePhoto(index)}
                  className="mt-2 w-full rounded-full border-2 border-pink-400 py-2 text-sm font-semibold text-pink-500 transition hover:bg-pink-50"
                  >
                  ↻ Retake
                  </button>

                  <p className="py-2 text-center text-sm font-medium text-gray-500">
                    Photo {index + 1}
                  </p>
                </div>
              ))}
            </div>
            
            {photostrip && (
            <div className="mt-10 flex flex-col items-center">
            <h2 className="mb-5 text-2xl font-bold text-gray-700">
                Your Photostrip ♡
             </h2>

            <img
            src={photostrip}
            alt="Lumi Booth photostrip"
            className="w-full max-w-sm rounded-2xl shadow-2xl"
            />
            </div>
            )}

            {photostrip && (
            <div className="mt-6 flex gap-3">
            <a
                href={photostrip}
                download="lumi-booth.png"
                className="rounded-full bg-pink-500 px-8 py-3 font-semibold text-white transition hover:bg-pink-600"
            >
            Download 📥
            </a>

            <button
            onClick={retake}
            className="rounded-full border-2 border-pink-500 px-8 py-3 font-semibold text-pink-500 transition hover:bg-pink-50"
            >
            Retake ♡
            </button>
            </div>
            )}
            

          </div>
        )}

      </div>
    </main>
  );
}