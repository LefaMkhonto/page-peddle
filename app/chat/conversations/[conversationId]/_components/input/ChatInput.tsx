"use client";

import { Card } from "@/components/ui/card";
import React, { useTransition, useRef, useState } from "react";
import { textMessageSchema, imageMessageSchema } from "@/validation/chatInput";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useConversations } from "@/hooks/useConversation";
import { getXataClient } from "@/src/xata";
import { toNamespacedPath } from "path";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import TextareaAutosize from "react-textarea-autosize";
import { Button } from "@/components/ui/button";
import { ImageIcon, Plus, SendHorizonal } from "lucide-react";
import Image from "next/image";
import { XataFile } from "@xata.io/client";

import { Input } from "@/components/ui/input";
const xata = getXataClient();

type ChatInputProps = {
  senderId: string | undefined;
  conversationId: string;
  senderFirstName: string | undefined | null;
  recieverEmail: string | undefined | null;
  recieverFirstName: string | undefined | null;
};
const convertToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });

const ChatInput = ({
  senderId,
  conversationId,
  senderFirstName,
  recieverEmail,
  recieverFirstName,
}: ChatInputProps) => {
  const [Picture, setPicture] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedImage, setUploadedImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const textForm = useForm<z.infer<typeof textMessageSchema>>({
    resolver: zodResolver(textMessageSchema),
    defaultValues: {
      Content: "",
    },
  });
  const imageForm = useForm<z.infer<typeof imageMessageSchema>>({
    resolver: zodResolver(imageMessageSchema),
    defaultValues: {
      Image1: "",
    },
  });

  const fileRef = imageForm.register("Image1", { required: true });

  const handleInputChange = (event: any) => {
    const { value, selectionStart } = event.target;

    if (selectionStart !== null) {
      textForm.setValue("Content", value);
    }
  };

  const handleImageIconClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setSelectedFile(file);

      imageForm.setValue("Image1", [file]);
      imageForm.trigger("Image1");

      const base64File = await convertToBase64(file);
      setPicture(base64File.split(",")[1]);
      setUploadedImage(true);
      setIsDialogOpen(true);
    } else {
      setUploadedImage(false);
      setIsDialogOpen(false);
      setPicture(null);
    }
  };

  const handleSubmitText = (values: z.infer<typeof textMessageSchema>) => {
    if (!values.Content.trim()) return; // Prevent empty text submissions
    startTransition(async () => {
      const message = await xata.db.messages.create({
        senderId: senderId,
        conversationId: conversationId,
        type: "text",
        content: [values.Content],
      });

      await xata.db.conversations.update(conversationId, {
        lastMessageId: message.id,
      });
      await fetch(`/api/chatEmail`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: recieverEmail,
          firstName: recieverFirstName,
          senderFirstName: senderFirstName,
          message: values.Content,
          type: "text",
        }),
      });

      textForm.reset();
    });
  };

  const handleConfirmSendImage = async (
    values: z.infer<typeof imageMessageSchema>
  ) => {
    const file = values.Image1[0];
    if (!file) {
      imageForm.setError("Image1", { message: "No file selected." });
      return;
    }

    const base64File = await convertToBase64(file);
    const picture = base64File.split(",")[1];

    startTransition(async () => {
      const message = await xata.db.messages.create({
        senderId: senderId,
        conversationId: conversationId,
        type: "image",
        image: XataFile.fromBase64(picture),
      });

      await xata.db.conversations
        .update(conversationId, {
          lastMessageId: message.id,
        })
        .then(() => {
          imageForm.reset();
          setIsDialogOpen(false);
        })
        .catch((error) => {
          console.error(error, "Unexpected error occured");
        });
      await fetch(`/api/chatEmail`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: recieverEmail,
          firstName: recieverFirstName,
          senderFirstName: senderFirstName,
          message: `data:image/jpeg;base64,${Picture}`,
          type: "image",
        }),
      });

      setSelectedFile(null);
      textForm.reset();
    });
  };

  const handleCancelSendImage = () => {
    setSelectedFile(null);
    setIsDialogOpen(false);
    setPicture(null);
  };

  return (
    <div className="flex flex-row gap-2 items-center w-full">
      {/* image sending form */}
      <Form {...imageForm}>
        <form onSubmit={imageForm.handleSubmit(handleConfirmSendImage)}>
          <div>
            <FormField
              control={imageForm.control}
              name="Image1"
              render={({ field }) => (
                <FormItem>
                  <label
                    htmlFor="image-upload"
                    className="inline-flex items-center justify-center w-12 h-12 cursor-pointer"
                    onClick={handleImageIconClick}
                  >
                    <ImageIcon color="#22c55e" />
                  </label>
                  <div className="max-w-[500px] ">
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                      <DialogContent className="max-w-[500px] ">
                        <DialogTitle>Confirm Image</DialogTitle>
                        <p>Are you sure you want to send this image?</p>{" "}
                        {Picture && (
                          <div className="w-full">
                            <Image
                              src={`data:image/jpeg;base64,${Picture}`}
                              alt="Uploaded Preview"
                              className="rounded border p-2 justify-self-center items-center"
                              style={{ maxWidth: "100%", height: "auto" }}
                              width={300}
                              height={300}
                            />
                          </div>
                        )}
                        <FormMessage />
                        <DialogFooter className="gap-2">
                          <Button
                            type="submit"
                            onClick={() =>
                              imageForm.handleSubmit(handleConfirmSendImage)()
                            }
                            disabled={isPending}
                          >
                            Send
                          </Button>
                          <Button
                            variant="outline"
                            onClick={handleCancelSendImage}
                          >
                            Cancel
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <FormControl>
                    <Input
                      type="file"
                      {...fileRef}
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileChange}
                      ref={(el) => {
                        fileInputRef.current = el;
                        field.ref(el);
                      }}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </form>
      </Form>
      {/* text message form */}
      <Form {...textForm}>
        <form
          onSubmit={textForm.handleSubmit(handleSubmitText)}
          className="flex gap-2 items-center w-full"
        >
          <Card className="w-full p-2 rounded-lg relative">
            <div>
              <FormField
                control={textForm.control}
                name="Content"
                render={({ field }) => (
                  <FormItem className="h-full w-full">
                    <FormControl>
                      <TextareaAutosize
                        rows={1}
                        maxRows={3}
                        {...field}
                        onChange={handleInputChange}
                        onClick={handleInputChange}
                        placeholder="Type a message..."
                        className="min-h-full w-full resize-none border-0 outline-0 bg-card text-card-foreground placeholder:text-muted-foreground p-1.5"
                        onKeyDown={async (e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            await textForm.handleSubmit(handleSubmitText)();
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </Card>
          <Button size="icon" type="submit" disabled={isPending}>
            <SendHorizonal />
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default ChatInput;
