import { useRef, useState } from 'react';
import { ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import toast from 'react-hot-toast';
import { resolveImageUrl } from '../../utils/formatters';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

/**
 * Interactive drag-and-drop image uploader supporting multiple photo previews,
 * client-side MIME/size guards, and retained server images during editing.
 */
export default function ImageDropzone({
  files = [],
  setFiles,
  existingImages = [],
  onRemoveExisting,
  maxFiles = 4,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const totalCount = existingImages.length + files.length;

  const processFileList = (incomingFiles) => {
    const valid = [];
    const remainingSlots = maxFiles - totalCount;

    if (remainingSlots <= 0) {
      toast.error(`Maximum ${maxFiles} photos allowed per report.`);
      return;
    }

    for (const file of Array.from(incomingFiles)) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error(`${file.name}: Only JPG, PNG, or WEBP images are allowed.`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        toast.error(`${file.name}: Exceeds 5 MB limit.`);
        continue;
      }
      if (valid.length < remainingSlots) {
        valid.push({
          file,
          previewUrl: URL.createObjectURL(file),
          id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
        });
      }
    }

    if (valid.length > 0) {
      setFiles((prev) => [...prev, ...valid]);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    processFileList(event.dataTransfer.files);
  };

  const handleRemoveNew = (id) => {
    setFiles((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition ${
          dragging
            ? 'border-[#4F46E5] bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-950/30'
            : 'border-slate-300 bg-slate-50/70 hover:border-[#4F46E5]/60 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-indigo-500/50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple={maxFiles > 1}
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            processFileList(e.target.files);
            e.target.value = '';
          }}
        />
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-[#4F46E5] dark:bg-indigo-500/20 dark:text-indigo-300">
          {dragging ? <ImagePlus className="h-6 w-6" /> : <UploadCloud className="h-6 w-6" />}
        </div>
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Drag &amp; drop photos here, or click to browse
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          JPG, PNG, or WEBP up to 5 MB each ({totalCount}/{maxFiles} attached)
        </p>
      </div>

      {(existingImages.length > 0 || files.length > 0) && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {existingImages.map((imgUrl) => (
            <div
              key={imgUrl}
              className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
            >
              <img
                src={resolveImageUrl(imgUrl)}
                alt="Uploaded item"
                className="h-full w-full object-cover"
              />
              {onRemoveExisting && (
                <button
                  type="button"
                  onClick={() => onRemoveExisting(imgUrl)}
                  aria-label="Remove existing photo"
                  className="absolute right-2 top-2 rounded-lg bg-slate-900/80 p-1.5 text-white opacity-90 transition hover:bg-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
              <span className="absolute bottom-1.5 left-1.5 rounded bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-medium text-white">
                Saved
              </span>
            </div>
          ))}

          {files.map((item) => (
            <div
              key={item.id}
              className="group relative aspect-square overflow-hidden rounded-xl border border-indigo-200 bg-slate-100 dark:border-indigo-500/40 dark:bg-slate-800"
            >
              <img
                src={item.previewUrl}
                alt={item.file.name}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemoveNew(item.id)}
                aria-label={`Remove ${item.file.name}`}
                className="absolute right-2 top-2 rounded-lg bg-slate-900/80 p-1.5 text-white transition hover:bg-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <span className="absolute bottom-1.5 left-1.5 max-w-[80%] truncate rounded bg-[#4F46E5]/90 px-1.5 py-0.5 text-[10px] font-medium text-white">
                New
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
