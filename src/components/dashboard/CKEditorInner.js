"use client";

import { useEffect, useRef } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  ClassicEditor,
  Essentials,
  Paragraph,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading,
  Link,
  List,
  BlockQuote,
  Table,
  TableToolbar,
  Image,
  ImageUpload,
  ImageToolbar,
  ImageResize,
  CodeBlock,
  HorizontalLine,
  RemoveFormat,
  Undo,
} from "ckeditor5";
import "ckeditor5/ckeditor5.css";

class HhcUploadAdapter {
  constructor(loader, folder) {
    this.loader = loader;
    this.folder = folder || "general";
    this.controller = new AbortController();
  }

  async upload() {
    const file = await this.loader.file;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", this.folder);

    const res = await fetch("/api/upload", {
      method: "POST",
      credentials: "include",
      body: formData,
      signal: this.controller.signal,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url) {
      throw new Error(data.error || "Image upload failed");
    }
    return { default: data.url };
  }

  abort() {
    this.controller.abort();
  }
}

export default function CKEditorInner({
  value = "",
  onChange,
  folder = "general",
}) {
  const folderRef = useRef(folder);
  useEffect(() => {
    folderRef.current = folder;
  }, [folder]);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-background">
      <CKEditor
        editor={ClassicEditor}
        data={value || ""}
        onReady={(editor) => {
          editor.plugins.get("FileRepository").createUploadAdapter = (loader) =>
            new HhcUploadAdapter(loader, folderRef.current);
        }}
        onChange={(_, editor) => {
          onChange?.(editor.getData());
        }}
        config={{
          licenseKey: "GPL",
          plugins: [
            Essentials,
            Paragraph,
            Bold,
            Italic,
            Underline,
            Strikethrough,
            Heading,
            Link,
            List,
            BlockQuote,
            Table,
            TableToolbar,
            Image,
            ImageUpload,
            ImageToolbar,
            ImageResize,
            CodeBlock,
            HorizontalLine,
            RemoveFormat,
            Undo,
          ],
          toolbar: [
            "undo",
            "redo",
            "|",
            "heading",
            "|",
            "bold",
            "italic",
            "underline",
            "strikethrough",
            "removeFormat",
            "|",
            "link",
            "bulletedList",
            "numberedList",
            "blockQuote",
            "|",
            "uploadImage",
            "insertTable",
            "codeBlock",
            "horizontalLine",
          ],
          heading: {
            options: [
              {
                model: "paragraph",
                title: "Paragraph",
                class: "ck-heading_paragraph",
              },
              {
                model: "heading2",
                view: "h2",
                title: "Heading 2",
                class: "ck-heading_heading2",
              },
              {
                model: "heading3",
                view: "h3",
                title: "Heading 3",
                class: "ck-heading_heading3",
              },
              {
                model: "heading4",
                view: "h4",
                title: "Heading 4",
                class: "ck-heading_heading4",
              },
            ],
          },
          image: {
            toolbar: ["imageTextAlternative", "toggleImageCaption", "|", "resizeImage"],
          },
          table: {
            contentToolbar: ["tableColumn", "tableRow", "mergeTableCells"],
          },
        }}
      />
    </div>
  );
}
