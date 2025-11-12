import { Component, createSignal } from "solid-js";
import { Card, CardBody, CardTitle, Button, Input, Textarea, Alert, Badge } from "components";
import { t } from "../i18n";

export const Contact: Component = () => {
  const [name, setName] = createSignal("");
  const [email, setEmail] = createSignal("");
  const [subject, setSubject] = createSignal("General");
  const [message, setMessage] = createSignal("");
  const [sent, setSent] = createSignal(false);

  function handleSubmit(e?: Event) {
    e?.preventDefault();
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
      <h1 class="text-2xl font-bold mb-4">{t('contact.title')}</h1>

      <div class="grid gap-4 md:grid-cols-3">
        <Card class="bg-base-100 shadow col-span-1">
          <CardBody>
            <CardTitle>{t('contact.getInTouchTitle')}</CardTitle>
            <p class="text-sm text-base-content/70">{t('contact.getInTouchDescription')}</p>

            <div class="mt-4 space-y-2 text-sm">
              <div><Badge class="badge-sm mr-2">{t('contact.emailLabel')}</Badge> hello@galaxy.app</div>
              <div><Badge class="badge-sm mr-2">{t('contact.supportLabel')}</Badge> support@galaxy.app</div>
            </div>

            <div class="mt-4">
              <Button class="btn-sm">{t('contact.communityButton')}</Button>
            </div>
          </CardBody>
        </Card>

        <Card class="bg-base-100 shadow md:col-span-2">
          <CardBody>
            <CardTitle>{t('contact.formTitle')}</CardTitle>

            {sent() ? (
              <Alert class="alert-success">{t('contact.sentMessage')}</Alert>
            ) : (
              <form class="grid gap-3 mt-3" onSubmit={handleSubmit}>
                <Input class="input input-bordered w-full" placeholder={t('contact.placeholder.name')} value={name()} onInput={(e) => setName((e.target as HTMLInputElement).value)} />
                <Input class="input input-bordered w-full" placeholder={t('contact.placeholder.email')} value={email()} onInput={(e) => setEmail((e.target as HTMLInputElement).value)} />

                <select class="select select-bordered w-full" value={subject()} onInput={(e) => setSubject((e.target as HTMLSelectElement).value)}>
                  <option>{t('contact.subject.options.general')}</option>
                  <option>{t('contact.subject.options.bug')}</option>
                  <option>{t('contact.subject.options.feature')}</option>
                  <option>{t('contact.subject.options.partner')}</option>
                </select>

                <Textarea class="textarea textarea-bordered w-full h-32" placeholder={t('contact.placeholder.message')} value={message()} onInput={(e) => setMessage((e.target as HTMLTextAreaElement).value)} />

                <div class="flex items-center justify-between">
                  <div class="text-sm text-base-content/70">{t('contact.replyETA')}</div>
                  <div class="text-right">
                    <Button class="btn btn-primary" type="submit">{t('contact.sendButton')}</Button>
                  </div>
                </div>
              </form>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default Contact;
