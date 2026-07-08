"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImageIcon, Upload, Video } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { registerMediaAction } from "@/lib/media/actions";
import { MEDIA_FOLDERS } from "@/lib/media/constants";
import { uploadMediaFile } from "@/lib/media/upload-client";

type MediaUploadCardProps = {
  userId: string;
  defaultFolder?: string;
};

export function MediaUploadCard({ userId, defaultFolder = "general" }: MediaUploadCardProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const [folder, setFolder] = useState(defaultFolder);
  const [customFolder, setCustomFolder] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const resolvedFolder =
    folder === "custom" ? customFolder.trim().toLowerCase() || "general" : folder;

  const uploadFiles = async (files: FileList | File[]) => {
    const fileArray = [...files];

    if (fileArray.length === 0) {
      return;
    }

    startTransition(async () => {
      let successCount = 0;

      for (const file of fileArray) {
        try {
          const payload = await uploadMediaFile(userId, file, resolvedFolder);
          const formData = new FormData();

          Object.entries(payload).forEach(([key, value]) => {
            if (value !== null && value !== undefined) {
              formData.set(key, String(value));
            }
          });

          const result = await registerMediaAction(formData);

          if (result.success) {
            successCount += 1;
          } else {
            toast.error(`${file.name}: ${result.error}`);
          }
        } catch (error) {
          toast.error(
            `${file.name}: ${error instanceof Error ? error.message : "อัปโหลดไม่สำเร็จ"}`,
          );
        }
      }

      if (successCount > 0) {
        toast.success(`อัปโหลดสำเร็จ ${successCount} ไฟล์`);
        router.refresh();
      }
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      void uploadFiles(event.target.files);
      event.target.value = "";
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    if (event.dataTransfer.files.length > 0) {
      void uploadFiles(event.dataTransfer.files);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>อัปโหลดไฟล์</CardTitle>
        <CardDescription>รูปภาพ (สูงสุด 10 MB) หรือวิดีโอ (สูงสุด 100 MB)</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>โฟลเดอร์</Label>
            <Select value={folder} onValueChange={(value) => value && setFolder(value)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="เลือกโฟลเดอร์" />
              </SelectTrigger>
              <SelectContent>
                {MEDIA_FOLDERS.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
                <SelectItem value="custom">กำหนดเอง</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {folder === "custom" ? (
            <div className="space-y-2">
              <Label htmlFor="custom-folder">ชื่อโฟลเดอร์</Label>
              <Input
                id="custom-folder"
                value={customFolder}
                onChange={(event) => setCustomFolder(event.target.value)}
                placeholder="เช่น campaigns"
              />
            </div>
          ) : null}
        </div>

        <div
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-8 text-center transition-colors ${
            isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/30"
          }`}
        >
          <div className="flex gap-2">
            <ImageIcon className="text-muted-foreground size-8" />
            <Video className="text-muted-foreground size-8" />
          </div>
          <div>
            <p className="font-medium">ลากไฟล์มาวาง หรือเลือกจากเครื่อง</p>
            <p className="text-muted-foreground text-sm">JPG, PNG, GIF, WebP, MP4, MOV, WebM</p>
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => inputRef.current?.click()}
          >
            <Upload />
            {isPending ? "กำลังอัปโหลด..." : "เลือกไฟล์"}
          </Button>
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            multiple
            accept="image/jpeg,image/png,image/gif,image/webp,video/mp4,video/quicktime,video/webm"
            onChange={handleFileChange}
          />
        </div>
      </CardContent>
    </Card>
  );
}
