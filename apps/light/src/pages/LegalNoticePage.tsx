import { createAsync, useLocation } from "@solidjs/router";
import { getLangFromPathname } from "~/i18n/utils";
import { MainLayout } from "~/components/MainLayout";
import { getSession } from "~/lib/session";

const copyByLang = {
	en: {
		title: "Legal Notice",
		heading: "Legal Notice",
		intro:
			"This Legal Notice provides publisher and hosting information required by law in many jurisdictions. Replace placeholders with your organization's information before publishing.",
		publisherTitle: "Publisher / Website operator",
		companyName: "Company name:",
		companyValue: "Your Company Ltd.",
		address: "Registered address:",
		addressValue: "Street address, City, Country",
		contactEmail: "Contact email:",
		phone: "Phone:",
		phoneValue: "+00 0 0000 0000",
		directorTitle: "Director / Responsible editor",
		directorName: "Name:",
		directorValue: "Site Owner",
		identifiersTitle: "Company identifiers",
		vat: "VAT / Tax ID:",
		vatValue: "XX-XXXXXXXX",
		regNumber: "Company registration number:",
		regNumberValue: "00000000",
		hostingTitle: "Hosting provider",
		host: "Host:",
		hostValue: "Hosting Provider Ltd.",
		hostAddress: "Address:",
		hostAddressValue: "Host address",
		hostContact: "Contact:",
		hostContactValue: "host@example.com",
		ipTitle: "Intellectual property",
		ip: "All content, design, images and code on this site are protected by copyright and other intellectual property rights unless otherwise noted. You may not reproduce or reuse content without permission.",
		liabilityTitle: "Liability",
		liability:
			"The site operator endeavors to keep content accurate and up-to-date but provides no guarantee. The operator is not liable for indirect damages resulting from use of the site. Links to third-party sites are provided for convenience; we are not responsible for their content.",
		lawTitle: "Applicable law & jurisdiction",
		law:
			"These notices are governed by the laws of the country where the publisher is established. For disputes, the competent courts are those of the publisher's domicile, unless mandatory law says otherwise.",
		footer: "This text is a template. Make sure to adapt it and verify legal obligations for the jurisdictions where you operate.",
	},
	fr: {
		title: "Mentions légales",
		heading: "Mentions légales",
		intro:
			"Ce document rassemble les informations légales concernant l'éditeur et l'hébergement du site. Remplacez les champs entre crochets par vos informations.",
		publisherTitle: "Éditeur",
		companyName: "Nom de l'entreprise :",
		companyValue: "Votre Société SARL",
		address: "Adresse enregistrée :",
		addressValue: "Rue, Ville, Pays",
		contactEmail: "Email de contact :",
		phone: "Téléphone :",
		phoneValue: "+00 0 0000 0000",
		directorTitle: "Responsable de la publication",
		directorName: "Nom :",
		directorValue: "Nom du responsable",
		identifiersTitle: "Identification",
		vat: "SIRET / TVA :",
		vatValue: "FR XX XXX XXX XXX",
		regNumber: "Numéro d'inscription :",
		regNumberValue: "000 000 000",
		hostingTitle: "Hébergement",
		host: "Hébergeur :",
		hostValue: "Fournisseur d'hébergement",
		hostAddress: "Adresse :",
		hostAddressValue: "Adresse de l'hébergeur",
		hostContact: undefined as string | undefined,
		hostContactValue: undefined as string | undefined,
		ipTitle: "Propriété intellectuelle",
		ip: "Les contenus présents sur ce site sont protégés par le droit d'auteur. Toute reproduction requiert l'autorisation de l'éditeur.",
		liabilityTitle: "Responsabilité",
		liability:
			"L'éditeur fait ses meilleurs efforts pour garantir l'exactitude des informations, mais n'encourt aucune responsabilité en cas d'erreur ou d'omission.",
		lawTitle: "Droit applicable & juridiction",
		law:
			"Ces mentions sont régies par le droit du pays où l'éditeur est établi. En cas de litige, les tribunaux compétents sont ceux du domicile de l'éditeur, sauf disposition légale obligatoire contraire.",
		footer: "Modèle informatif — adaptez-le à vos obligations locales avant publication.",
	},
	es: {
		title: "Aviso legal",
		heading: "Aviso legal",
		intro: "Este aviso legal contiene la identificación del editor y del alojamiento del sitio. Sustituya los marcadores por los datos de su organización.",
		publisherTitle: "Editor",
		companyName: "Nombre de la empresa:",
		companyValue: "Su Empresa S.L.",
		address: "Dirección registrada:",
		addressValue: "Calle, Ciudad, País",
		contactEmail: "Correo de contacto:",
		phone: "Teléfono:",
		phoneValue: "+00 0 0000 0000",
		directorTitle: "Responsable",
		directorName: "Nombre:",
		directorValue: "Responsable del sitio",
		identifiersTitle: "Identificadores",
		vat: "NIF / VAT:",
		vatValue: "ES XXXXXXXXX",
		regNumber: "Registro:",
		regNumberValue: "00000000",
		hostingTitle: "Alojamiento",
		host: "Proveedor:",
		hostValue: "Proveedor de hosting",
		hostAddress: undefined as string | undefined,
		hostAddressValue: undefined as string | undefined,
		hostContact: "Contacto:",
		hostContactValue: "host@example.com",
		ipTitle: "Propiedad intelectual",
		ip: "Los contenidos del sitio están protegidos por derechos de autor. No se permite la reproducción sin autorización.",
		liabilityTitle: undefined as string | undefined,
		liability: undefined as string | undefined,
		lawTitle: "Ley aplicable y jurisdicción",
		law: "Este aviso se rige por las leyes del país donde está establecido el editor. Para disputas, los tribunales competentes serán los del domicilio del editor, salvo obligación legal en contrario.",
		footer: "Plantilla informativa: ajústela y consulte asesoramiento legal según su jurisdicción.",
	},
	ja: {
		title: "法的通知",
		heading: "法的通知",
		intro: "このページには、サイト運営者およびホスティング事業者の情報が記載されます。公開前にプレースホルダを実際の情報に置き換えてください。",
		publisherTitle: "運営者",
		companyName: "会社名：",
		companyValue: "貴社名",
		address: "登録住所：",
		addressValue: "住所、都市、国",
		contactEmail: "連絡用メール：",
		phone: "電話番号：",
		phoneValue: "+00 0 0000 0000",
		directorTitle: "責任者",
		directorName: "氏名：",
		directorValue: "サイト責任者名",
		identifiersTitle: "会社情報",
		vat: "法人番号 / VAT：",
		vatValue: "XXXXXXXX",
		regNumber: undefined as string | undefined,
		regNumberValue: undefined as string | undefined,
		hostingTitle: "ホスティング",
		host: "ホストプロバイダ：",
		hostValue: "ホスティング事業者名",
		hostAddress: undefined as string | undefined,
		hostAddressValue: undefined as string | undefined,
		hostContact: "連絡先：",
		hostContactValue: "host@example.com",
		ipTitle: "知的財産",
		ip: "サイト上のコンテンツは著作権等により保護されています。無断転載を禁じます。",
		liabilityTitle: undefined as string | undefined,
		liability: undefined as string | undefined,
		lawTitle: "適用法および管轄",
		law: "本通知は、発行者が所在する国の法令に準拠します。紛争が生じた場合、発行者の所在地を管轄する裁判所が専属的管轄となります（ただし、強行法規がある場合は除きます）。",
		footer: "テンプレート文。公開前に現地の法的要件を確認してください。",
	},
};

export function LegalNoticePage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const copy = copyByLang[lang];
	const session = createAsync(() => getSession());

	return (
		<MainLayout title={copy.title} sidebar={false} user={session()?.user ?? null} isAdmin={session()?.isAdmin ?? false}>
			<section class="container mx-auto px-6 py-20">
				<div class="max-w-3xl mx-auto">
					<h1 class="text-3xl sm:text-4xl font-bold mb-4">{copy.heading}</h1>

					<p class="text-lg text-muted-foreground mb-4">{copy.intro}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.publisherTitle}</h2>
					<p class="text-muted-foreground mb-4">
						{copy.companyName} <strong>{copy.companyValue}</strong>
						<br />
						{copy.address} <strong>{copy.addressValue}</strong>
						<br />
						{copy.contactEmail}{" "}
						<a class="text-primary underline" href="mailto:privacy@example.com">
							privacy@example.com
						</a>
						<br />
						{copy.phone} <strong>{copy.phoneValue}</strong>
					</p>

					<h2 class="text-lg font-semibold mt-6">{copy.directorTitle}</h2>
					<p class="text-muted-foreground mb-4">
						{copy.directorName} <strong>{copy.directorValue}</strong>
					</p>

					<h2 class="text-lg font-semibold mt-6">{copy.identifiersTitle}</h2>
					<p class="text-muted-foreground mb-4">
						{copy.vat} <strong>{copy.vatValue}</strong>
						{copy.regNumber && (
							<>
								<br />
								{copy.regNumber} <strong>{copy.regNumberValue}</strong>
							</>
						)}
					</p>

					<h2 class="text-lg font-semibold mt-6">{copy.hostingTitle}</h2>
					<p class="text-muted-foreground mb-4">
						{copy.host} <strong>{copy.hostValue}</strong>
						{copy.hostAddress && (
							<>
								<br />
								{copy.hostAddress} <strong>{copy.hostAddressValue}</strong>
							</>
						)}
						{copy.hostContact && (
							<>
								<br />
								{copy.hostContact} <strong>{copy.hostContactValue}</strong>
							</>
						)}
					</p>

					<h2 class="text-lg font-semibold mt-6">{copy.ipTitle}</h2>
					<p class="text-muted-foreground mb-4">{copy.ip}</p>

					{copy.liabilityTitle && (
						<>
							<h2 class="text-lg font-semibold mt-6">{copy.liabilityTitle}</h2>
							<p class="text-muted-foreground mb-4">{copy.liability}</p>
						</>
					)}

					<h2 class="text-lg font-semibold mt-6">{copy.lawTitle}</h2>
					<p class="text-muted-foreground mb-4">{copy.law}</p>

					<p class="text-sm text-muted-foreground mt-8">{copy.footer}</p>
				</div>
			</section>
		</MainLayout>
	);
}

export default LegalNoticePage;
