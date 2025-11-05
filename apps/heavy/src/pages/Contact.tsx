import { Component, createSignal } from "solid-js";

export const Contact: Component = () => {
  const [name, setName] = createSignal("");
  const [email, setEmail] = createSignal("");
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
    }, 1500);
  }

  return (
    <div>
      <h1 class="text-2xl font-bold mb-4">Contact</h1>

      <div class="card bg-base-100 shadow p-4">
        {sent() ? (
          <div class="alert alert-success">Message sent — thank you!</div>
        ) : (
          <form class="grid gap-3" onSubmit={handleSubmit}>
            <input class="input input-bordered w-full" placeholder="Your name" value={name()} onInput={(e) => setName((e.target as HTMLInputElement).value)} />
            <input class="input input-bordered w-full" placeholder="Your email" value={email()} onInput={(e) => setEmail((e.target as HTMLInputElement).value)} />
            <textarea class="textarea textarea-bordered w-full" placeholder="Message" value={message()} onInput={(e) => setMessage((e.target as HTMLTextAreaElement).value)} />
            <div class="text-right">
              <button class="btn btn-primary" type="submit">Send</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Contact;
