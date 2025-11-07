import { Component, createSignal } from "solid-js";
import { Card, CardBody, CardTitle, Button, Input, Textarea, Alert, Badge } from "components";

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
    <div>
      <h1 class="text-2xl font-bold mb-4">Contact</h1>

      <div class="grid gap-4 md:grid-cols-3">
        <Card class="bg-base-100 shadow col-span-1">
          <CardBody>
            <CardTitle>Get in touch</CardTitle>
            <p class="text-sm text-base-content/70">Have a question or feedback? Drop us a line and we’ll get back to you shortly.</p>

            <div class="mt-4 space-y-2 text-sm">
              <div><Badge class="badge-sm mr-2">Email</Badge> hello@galaxy.app</div>
              <div><Badge class="badge-sm mr-2">Support</Badge> support@galaxy.app</div>
            </div>

            <div class="mt-4">
              <Button class="btn-sm">Community</Button>
            </div>
          </CardBody>
        </Card>

        <Card class="bg-base-100 shadow md:col-span-2">
          <CardBody>
            <CardTitle>Contact form</CardTitle>

            {sent() ? (
              <Alert class="alert-success">Message sent — thank you!</Alert>
            ) : (
              <form class="grid gap-3 mt-3" onSubmit={handleSubmit}>
                <Input class="input input-bordered w-full" placeholder="Your name" value={name()} onInput={(e) => setName((e.target as HTMLInputElement).value)} />
                <Input class="input input-bordered w-full" placeholder="Your email" value={email()} onInput={(e) => setEmail((e.target as HTMLInputElement).value)} />

                <select class="select select-bordered w-full" value={subject()} onInput={(e) => setSubject((e.target as HTMLSelectElement).value)}>
                  <option>General</option>
                  <option>Bug report</option>
                  <option>Feature request</option>
                  <option>Partnership</option>
                </select>

                <Textarea class="textarea textarea-bordered w-full h-32" placeholder="Message" value={message()} onInput={(e) => setMessage((e.target as HTMLTextAreaElement).value)} />

                <div class="flex items-center justify-between">
                  <div class="text-sm text-base-content/70">We aim to reply within 48 hours.</div>
                  <div class="text-right">
                    <Button class="btn btn-primary" type="submit">Send message</Button>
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
