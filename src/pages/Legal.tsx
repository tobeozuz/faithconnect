import type { ReactNode } from 'react'
import { config } from '../config'
import { Link } from '../router'
import { Missing } from '../components/ui'

/* DRAFT. Written to match what the app does on the date below. If the app starts
   doing something new with people's information, change these pages first. */
const updated = '27 December 2026'
const Who = () => config.operator ? <>{config.operator}</> : <Missing>legal name of the person or ministry to be added</Missing>
const Email = () => config.contactEmail ? <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a> : <Missing>contact email to be added</Missing>
const Out = ({ to, children }: { to: string; children: ReactNode }) => <a href={to} target="_blank" rel="noopener">{children}</a>
type Part = [string, ReactNode]

function Page({ title, intro, parts }: { title: string; intro: ReactNode; parts: Part[] }) {
  const unfinished = !config.operator || !config.contactEmail || !config.governingLaw
  return (
    <>
      <section className="bg-sky text-deep"><div className="mx-auto w-full max-w-3xl px-[clamp(18px,4vw,48px)] pt-10 pb-14"><h1 className="text-[clamp(44px,7vw,80px)]!">{title}</h1><p className="mt-5 text-xl font-medium">{intro}</p><p className="mt-4 font-semibold">Last updated {updated}</p></div></section>
      <section className="mx-auto w-full max-w-3xl px-[clamp(18px,4vw,48px)] py-12">
        {unfinished && <p className="mb-10 rounded-2xl bg-sun px-5 py-4 font-semibold text-deep">This is a draft. The marked details must be filled in, and a lawyer should check it before launch.</p>}
        {parts.map(([h, body]) => <div key={h} className="mb-10 text-lg leading-relaxed [&_a]:font-semibold [&_a]:text-link [&_a]:underline [&_li]:mt-2 [&_p+p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6"><h2 className="mb-3 text-[30px]!">{h}</h2>{body}</div>)}
      </section>
    </>
  )
}

export const Privacy = () => <Page title="Privacy Policy" intro="What Faith Connect knows about you, who can see it, and how to take it back." parts={[
  ['Who we are', <p>Faith Connect is run by <Who />. We decide how your information is used. For anything about privacy, write to <Email />.</p>],
  ['If you are under 18', <><p>You must be 13 or over to have an account. If you are 13 to 17, a parent or legal guardian must say yes first, using their own Google account. Until then we keep only your first name, your age date and your sign-in, so that we can ask them.</p><p>We protect you by default: private chats are off until you turn 18, your account starts with your first name and no photo, and we do not show other members that you are under 18.</p><p>Do not post your school, address, phone number or where you will be. If anyone makes you uncomfortable, report the post and tell an adult you trust.</p></>],
  ['If you are a parent or guardian', <><p>When you say yes, we keep a record that links your account to your teenager’s, with the date. Google gives us your name and email address. We use them only to show who gave permission and to contact you about it.</p><p>You can take your permission back with the same link, and your teenager loses access straight away. You can also ask to see, correct or delete their information. If you think someone joined without permission or gave a false age, write to <Email /> and we will look into it.</p></>],
  ['What we collect', <ul>
    <li><b>From Google when you sign up:</b> your name, email address and profile picture. We never see your Google password.</li>
    <li><b>Your date of birth when you join:</b> we keep only the date you turn 18, which works out your age. Nobody else in the app can see it.</li>
    <li><b>Your profile:</b> the name, picture and words about you that you choose, and the church you pick.</li>
    <li><b>What you share:</b> posts, prayers, testimonies, photos, reactions, live room messages and chats.</li>
    <li><b>Your streak:</b> the dates you opened the app.</li>
    <li><b>Reports:</b> the post you reported and that you reported it.</li>
    <li><b>Technical records:</b> our hosting companies log things like your internet address and browser to run and protect the service.</li>
    <li><b>The Get involved form:</b> your name, email and message, if you send it.</li>
  </ul>],
  ['Your faith is sensitive information', <><p>Using Faith Connect can show your religious beliefs, and a prayer can mention your health or your family. The law gives this kind of information extra protection.</p><p>We use it only because you clearly agree when you sign up, and your parent or guardian agrees too if you are under 18, and only to run Faith Connect. You can change your mind at any time by deleting your account. Please think before you share private details about someone else.</p></>],
  ['Who can see what', <ul>
    <li><b>All signed-in members</b> can see your profile, posts, testimonies, reactions and live room messages.</li>
    <li><b>Prayers without your name</b> are shown as Anonymous, and other members cannot look up who wrote them. We keep a private record so that you can manage your prayer, and we may use it to deal with abuse or a legal duty.</li>
    <li><b>Chats</b> are for adults only, and are between you and the person you are writing to. They are not end-to-end encrypted. We do not read them as a routine, but the people who run the database could open one to deal with a report, a fault or a legal duty.</li>
    <li><b>Your email address</b>, your age and your streak are not shown to other members.</li>
  </ul>],
  ['Why we use it', <ul>
    <li>To run your account and the features you use, because that is what you asked us for.</li>
    <li>To handle information about your faith, with your clear consent.</li>
    <li>To keep people safe, fix faults and deal with reports, because we have a fair reason to protect members.</li>
    <li>To follow the law.</li>
  </ul>],
  ['What we do not do', <p>We do not sell your information, show adverts or use it to build advertising profiles.</p>],
  ['Companies that help us', <><p>Google Firebase handles sign-in and stores Faith Connect’s information. Vercel hosts the website. They may handle information outside your country, including outside Nigeria and the UK, under their own legal safeguards.</p><p>Services, films and music come from YouTube, and we use YouTube API Services. When a page shows YouTube pictures or you play a video, Google receives information such as your internet address and may use cookies. See the <Out to="https://policies.google.com/privacy">Google Privacy Policy</Out>.</p><p>If you give money, the payment company you choose handles your card details. We never see them.</p></>],
  ['On your device', <p>We keep your sign-in, colour theme, unfinished posts and hidden posts in your browser’s storage. If someone enters an age under 13, the browser remembers for a day that they cannot join. We do not use advertising or tracking cookies of our own.</p>],
  ['How long we keep it', <><p>We keep your information while you have an account. You can delete a post at any time.</p><p>To delete everything else, open Settings and choose <b>Delete my account</b>. This removes your profile, posts, testimonies, streak, live rooms and sign-in. Messages you sent stay with the people you sent them to, and messages in other people’s live rooms stay there. Write to us if you want those removed too. Copies can remain for a short time in our providers’ backups, and we may keep what the law requires.</p></>],
  ['Your rights', <><p>You can ask us for a copy of your information, or ask us to correct it, delete it, limit how we use it or send it to another service. You can object to how we use it, and you can take back your consent. Write to <Email />.</p><p>You can also complain to the regulator: in Nigeria, the <Out to="https://ndpc.gov.ng">Nigeria Data Protection Commission</Out>; in the UK, the <Out to="https://ico.org.uk/make-a-complaint/">Information Commissioner’s Office</Out>.</p></>],
  ['Keeping it safe', <p>Information travels over a secure connection, and database rules limit what each member can open or change. No service is perfectly secure. If something goes wrong that puts you at risk, we will tell you and the regulator as the law requires.</p>],
  ['Changes', <p>If we change something important, we will tell you in the app before it takes effect, and ask again where we need your consent.</p>],
]} />

export const Terms = () => <Page title="Terms of Use" intro="The agreement between you and Faith Connect. Please read it before you join." parts={[
  ['Who this is with', <p>Faith Connect is run by <Who />. By creating an account you agree to these terms. Our <Link to="privacy">Privacy Policy</Link> explains how we use your information.</p>],
  ['Who can join', <p>You must be 13 or over. If you are under 18, a parent or legal guardian must agree to these terms for you and give permission from their own account. Use your own Google account and give your true date of birth. Look after your account, and tell us if someone else gets into it.</p>],
  ['It is free', <p>Every feature is free. Giving is always your choice and never unlocks anything. You must be 18 or over to give. Before you give, check the payment company’s own terms and refund rules.</p>],
  ['How we treat each other', <><p>Questions, doubts and disagreement are welcome. These are not:</p><ul>
    <li>bullying, threats, hatred, or shaming someone for what they shared</li>
    <li>sexual content, or anything that harms or exploits a child. We may report this to the police</li>
    <li>asking anyone under 18 to move to a private chat, share personal details or meet up</li>
    <li>scams, spam, asking members for money, or selling</li>
    <li>pretending to be someone else, including a pastor or a church</li>
    <li>sharing another person’s private information, prayer or chat without their permission</li>
    <li>posting work that belongs to someone else without permission</li>
    <li>anything illegal, or trying to break or copy data from the service</li>
  </ul></>],
  ['What you post is yours', <p>You keep ownership of what you share. You give us permission to store it and show it inside Faith Connect so that the service works. That permission ends when you delete it, except where a message is already with someone else.</p>],
  ['Reports and removals', <p>You can report a post from its menu. We may remove content, or limit or close an account, when these terms are broken or someone could be hurt. Where we can, we will tell you why. If you think we got it wrong, write to <Email />.</p>],
  ['Churches and videos', <><p>The churches listed are independent. A listing does not mean that a church runs, supports or is partnered with Faith Connect, or that we agree with everything it teaches. Names and logos belong to their owners.</p><p>Videos play from YouTube. By using them here you also agree to the <Out to="https://www.youtube.com/t/terms">YouTube Terms of Service</Out>. A video can be changed or taken down without us knowing.</p></>],
  ['When you need real help', <p>Prayer and encouragement here do not replace a doctor, counsellor, lawyer or the emergency services. If you or someone else is in danger, contact your local emergency number now.</p>],
  ['If something goes wrong', <><p>We work to keep Faith Connect running, but we cannot promise it will always be available or free of faults. Members are responsible for what they post.</p><p>As far as the law allows, we are not responsible for losses we could not reasonably have expected. Nothing here limits any responsibility or right that the law does not let us limit.</p></>],
  ['Leaving', <p>You can delete your account in Settings at any time. If we ever close Faith Connect, we will give notice in the app where we can.</p>],
  ['Changes and law', <p>If we make an important change, we will tell you in the app before it takes effect. If you do not agree, you can delete your account. These terms follow the laws of {config.governingLaw || <Missing>country to be added</Missing>}. You keep any protection that the law where you live gives you.</p>],
  ['Contact', <p>Write to <Email />.</p>],
]} />
