import { createSignal, Show } from "solid-js";
import { createAsync, useLocation } from "@solidjs/router";
import { Alert, Button, Card, Input, Textarea } from "@galaxy/ui";
import { getLangFromPathname, getRelativeLocaleUrl, useTranslationsRoute } from "~/i18n/utils";
import { LINK_MUTED } from "~/lib/styles";
import { Icon } from "~/components/Icon";
import { MainLayout } from "~/components/MainLayout";
import { getSocialLinks } from "~/lib/socials";
import { getSession } from "~/lib/session";

const copyByLang = {
	en: {
		title: "Contact",
		heading: "Contact",
		intro: "If you'd like to learn more about me before reaching out, feel free to read the",
		aboutLink: "About",
		introSuffix: "page.",
		contactInfo: "Contact information",
		name: "Name",
		nameValue: "John Doe",
		email: "Email",
		emailValue: "hello@example.com",
		address: "Address",
		addressValue: "123 Example St, City, Country",
		socials: "Socials",
		sendMessage: "Send a message",
		formName: "Name",
		formNamePlaceholder: "Your name",
		formEmail: "Email",
		formEmailPlaceholder: "you@example.com",
		formMessage: "Message",
		formMessagePlaceholder: "Write your message here...",
		send: "Send message",
		fillAllFields: "Please fill in all fields.",
		sent: "Thank you — your message was sent (simulated).",
	},
	fr: {
		title: "Contact",
		heading: "Contact",
		intro: "Si vous voulez en savoir plus sur moi avant de me contacter, consultez la page",
		aboutLink: "À propos",
		introSuffix: ".",
		contactInfo: "Informations de contact",
		name: "Nom",
		nameValue: "John Doe",
		email: "Email",
		emailValue: "bonjour@example.com",
		address: "Adresse",
		addressValue: "123 Rue Exemple, Ville, Pays",
		socials: "Réseaux",
		sendMessage: "Envoyer un message",
		formName: "Nom",
		formNamePlaceholder: "Votre nom",
		formEmail: "Email",
		formEmailPlaceholder: "vous@example.com",
		formMessage: "Message",
		formMessagePlaceholder: "Écrivez votre message...",
		send: "Envoyer",
		fillAllFields: "Veuillez remplir tous les champs.",
		sent: "Merci — votre message a été envoyé (simulé).",
	},
	es: {
		title: "Contacto",
		heading: "Contacto",
		intro: "Si quieres saber más sobre mí antes de contactar, visita la página",
		aboutLink: "Acerca",
		introSuffix: ".",
		contactInfo: "Información de contacto",
		name: "Nombre",
		nameValue: "John Doe",
		email: "Email",
		emailValue: "hola@example.com",
		address: "Dirección",
		addressValue: "Calle Ejemplo 123, Ciudad, País",
		socials: "Redes",
		sendMessage: "Enviar un mensaje",
		formName: "Nombre",
		formNamePlaceholder: "Tu nombre",
		formEmail: "Email",
		formEmailPlaceholder: "tu@ejemplo.com",
		formMessage: "Mensaje",
		formMessagePlaceholder: "Escribe tu mensaje...",
		send: "Enviar",
		fillAllFields: "Por favor, rellena todos los campos.",
		sent: "Gracias — tu mensaje fue enviado (simulado).",
	},
	ja: {
		title: "連絡",
		heading: "連絡",
		intro: "もし連絡する前に私について詳しく知りたい場合は、",
		aboutLink: "役",
		introSuffix: "をご覧ください。",
		contactInfo: "連絡先情報",
		name: "名前",
		nameValue: "John Doe",
		email: "メール",
		emailValue: "hello@example.com",
		address: "住所",
		addressValue: "〒123-4567 Example City, Country",
		socials: "ソーシャル",
		sendMessage: "メッセージを送る",
		formName: "名前",
		formNamePlaceholder: "あなたの名前",
		formEmail: "メール",
		formEmailPlaceholder: "you@example.com",
		formMessage: "メッセージ",
		formMessagePlaceholder: "メッセージを入力してください...",
		send: "送信",
		fillAllFields: "すべての項目を入力してください。",
		sent: "ありがとうございます — メッセージは送信されました（シミュレーション）。",
	},
};

export function ContactPage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const tRoute = useTranslationsRoute(lang);
	const copy = copyByLang[lang];
	const session = createAsync(() => getSession());
	const [submitted, setSubmitted] = createSignal(false);

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		const form = e.currentTarget as HTMLFormElement;
		const data = new FormData(form);
		const name = data.get("name")?.toString().trim();
		const email = data.get("email")?.toString().trim();
		const message = data.get("message")?.toString().trim();
		if (!name || !email || !message) {
			alert(copy.fillAllFields);
			return;
		}
		setSubmitted(true);
		form.reset();
		setTimeout(() => setSubmitted(false), 5000);
	}

	return (
		<MainLayout title={copy.title} sidebar={false} user={session()?.user ?? null} isAdmin={session()?.isAdmin ?? false}>
			<section class="container mx-auto px-6 py-20">
				<div class="max-w-3xl mx-auto">
					<h1 class="text-3xl sm:text-4xl font-bold mb-4">{copy.heading}</h1>

					<p class="mb-6 text-lg text-muted-foreground">
						{copy.intro}{" "}
						<a class="text-[var(--text-link)] underline" href={getRelativeLocaleUrl(lang, tRoute("about"))}>
							{copy.aboutLink}
						</a>{" "}
						{copy.introSuffix}
					</p>

					<div class="grid gap-8 md:grid-cols-2">
						<Card>
							<h2 class="text-xl font-semibold mb-3">{copy.contactInfo}</h2>
							<ul class="space-y-2 text-muted-foreground">
								<li>
									<strong>{copy.name}:</strong> {copy.nameValue}
								</li>
								<li>
									<strong>{copy.email}:</strong> {copy.emailValue}
								</li>
								<li>
									<strong>{copy.address}:</strong> {copy.addressValue}
								</li>
								<li>
									<strong>{copy.socials}:</strong>
									{getSocialLinks().map((s) => (
										<a class={`${LINK_MUTED} ml-2 inline-flex`} href={s.href} title={s.label}>
											<Icon name={s.icon} class="w-5 h-5 inline mr-2" />
										</a>
									))}
								</li>
							</ul>
						</Card>

						<Card>
							<h2 class="text-xl font-semibold mb-3">{copy.sendMessage}</h2>
							<form class="space-y-4" onSubmit={handleSubmit}>
								<Input id="name" name="name" type="text" label={copy.formName} placeholder={copy.formNamePlaceholder} required />

								<Input id="email" name="email" type="email" label={copy.formEmail} placeholder={copy.formEmailPlaceholder} required />

								<Textarea id="message" name="message" rows={5} label={copy.formMessage} placeholder={copy.formMessagePlaceholder} required />

								<div>
									<Button type="submit">
										{copy.send}
									</Button>
								</div>

								<Show when={submitted()}>
									<Alert variant="success">{copy.sent}</Alert>
								</Show>
							</form>
						</Card>
					</div>
				</div>
			</section>
		</MainLayout>
	);
}

export default ContactPage;
