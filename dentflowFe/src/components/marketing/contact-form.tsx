"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input-field";
import { cn } from "@/lib/cn";
import { contactSchema, type ContactValues } from "@/lib/schemas/contact";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-border bg-background px-3 text-sm text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent";

async function sendContact(values: ContactValues) {
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
  if (!response.ok) {
    throw new Error("Could not send");
  }
  return response.json() as Promise<{ ok: boolean }>;
}

export function ContactForm() {
  const [sentName, setSentName] = useState<string | null>(null);
  const form = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    mode: "onBlur",
    reValidateMode: "onBlur",
    defaultValues: {
      name: "",
      clinic: "",
      email: "",
      topic: "" as ContactValues["topic"],
      message: "",
    },
  });

  const send = useMutation({
    mutationFn: sendContact,
    onSuccess: (_data, values) => {
      setSentName(values.name);
      form.reset();
    },
  });

  if (sentName) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-accent-soft bg-primary-soft p-6"
      >
        <h2 className="font-heading text-xl font-semibold">Form checks out</h2>
        <p className="mt-2 max-w-[55ch] text-sm leading-relaxed text-text">
          Thanks, {sentName}. This demo validates the note and stops there. Nothing
          is stored or emailed.
        </p>
        <Button
          type="button"
          variant="secondary"
          className="mt-6"
          onClick={() => {
            setSentName(null);
            send.reset();
          }}
        >
          Write another
        </Button>
      </div>
    );
  }

  const topicError = form.formState.errors.topic?.message;
  const messageError = form.formState.errors.message?.message;

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={form.handleSubmit((values) => send.mutate(values))}
    >
      <h2 className="font-heading text-xl font-semibold">Send a note</h2>
      <InputField
        label="Your name"
        autoComplete="name"
        error={form.formState.errors.name?.message}
        {...form.register("name")}
      />
      <InputField
        label="Clinic"
        autoComplete="organization"
        error={form.formState.errors.clinic?.message}
        {...form.register("clinic")}
      />
      <InputField
        label="Email"
        type="email"
        autoComplete="email"
        error={form.formState.errors.email?.message}
        {...form.register("email")}
      />
      <div>
        <label htmlFor="topic" className="block text-sm font-medium text-text">
          Topic
        </label>
        <select
          id="topic"
          className={cn(fieldClass, "h-10", topicError && "border-danger")}
          aria-invalid={Boolean(topicError)}
          aria-describedby={topicError ? "topic-error" : undefined}
          {...form.register("topic")}
        >
          <option value="" disabled>
            Choose a topic
          </option>
          <option value="product">How the workspace fits</option>
          <option value="pricing">Plans and seats</option>
          <option value="support">The demo clinic</option>
        </select>
        {topicError ? (
          <p id="topic-error" className="mt-1 text-xs text-danger" role="alert">
            {topicError}
          </p>
        ) : null}
      </div>
      <div>
        <label htmlFor="message" className="block text-sm font-medium text-text">
          Message
        </label>
        <textarea
          id="message"
          rows={5}
          className={cn(fieldClass, "py-2.5", messageError && "border-danger")}
          aria-invalid={Boolean(messageError)}
          aria-describedby={messageError ? "message-error" : undefined}
          placeholder="Which part of the clinic day are you asking about?"
          {...form.register("message")}
        />
        {messageError ? (
          <p id="message-error" className="mt-1 text-xs text-danger" role="alert">
            {messageError}
          </p>
        ) : null}
      </div>
      {send.isError ? (
        <p className="text-sm text-danger" role="alert">
          That note could not be checked. Try again.
        </p>
      ) : null}
      <Button type="submit" className="w-full" disabled={send.isPending}>
        {send.isPending ? "Checking…" : "Send note"}
      </Button>
      <p className="text-xs leading-relaxed text-muted">
        The demo checks this form and does not store or email the message.
      </p>
    </form>
  );
}
