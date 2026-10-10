import { Component, createSignal } from "solid-js";
import { Alert, Badge, Button, Card, Input, Select, Textarea } from "@galaxy/ui";
import { t } from "../i18n";

export const Contact: Component = () => {
  const [name, setName] = createSignal("");
  const [email, setEmail] = createSignal("");
  const [subject, setSubject] = createSignal("General");
  const [message, setMessage] = createSignal("");
  const [sent, setSent] = createSignal(false);

  function handleSubmit(event?: Event) {
    event?.preventDefault();
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setName("");
      setEmail("");
      setMessage("");
      setSubject("General");
    }, 1400);
  }

  return (
    <div class="px-4 py-6">
      <h1 class="mb-4 text-2xl font-bold">{t("contact.title")}</h1>

      <div class="grid gap-4 md:grid-cols-3">
        <Card class="col-span-1">
          <h2 class="text-lg font-semibold">{t("contact.getInTouchTitle")}</h2>
          <p class="mt-2 text-sm text-[var(--text-muted)]">{t("contact.getInTouchDescription")}</p>

          <div class="mt-4 space-y-2 text-sm">
            <div><Badge size="sm">{t("contact.emailLabel")}</Badge> hello@foltree.app</div>
            <div><Badge size="sm">{t("contact.supportLabel")}</Badge> support@foltree.app</div>
          </div>

          <Button class="mt-4" variant="secondary" size="sm">{t("contact.communityButton")}</Button>
        </Card>

        <Card class="md:col-span-2">
          <h2 class="text-lg font-semibold">{t("contact.formTitle")}</h2>

          {sent() ? (
            <div class="mt-3">
              <Alert variant="success">{t("contact.sentMessage")}</Alert>
            </div>
          ) : (
            <form class="mt-3 grid gap-3" onSubmit={handleSubmit}>
              <Input placeholder={t("contact.placeholder.name")} value={name()} onInput={(event) => setName(event.currentTarget.value)} />
              <Input type="email" placeholder={t("contact.placeholder.email")} value={email()} onInput={(event) => setEmail(event.currentTarget.value)} />
              <Select
                value={subject()}
                onInput={(event) => setSubject(event.currentTarget.value)}
                options={[
                  t("contact.subject.options.general"),
                  t("contact.subject.options.bug"),
                  t("contact.subject.options.feature"),
                  t("contact.subject.options.partner"),
                ]}
              />
              <Textarea rows={5} placeholder={t("contact.placeholder.message")} value={message()} onInput={(event) => setMessage(event.currentTarget.value)} />

              <div class="flex items-center justify-between gap-3">
                <div class="text-sm text-[var(--text-muted)]">{t("contact.replyETA")}</div>
                <Button type="submit">{t("contact.sendButton")}</Button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Contact;
