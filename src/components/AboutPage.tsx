import { appInfo, author, contact, features, nameMeaning, techStack } from "../content/about";
import styles from "./AboutPage.module.scss";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
type AboutPageProps = {
  onBack: () => void;
};

export function AboutPage({ onBack }: AboutPageProps) {
  return (
    <article className={styles.about}>
      <div>
        <button type="button" className="btn" onClick={onBack}>
          ← Menu
        </button>
      </div>

      <section className={styles.hero}>
        <img src="/logo.png" alt="Slotype logo" className={styles.logo} />
        <h2>About {appInfo.name}</h2>
        <p className={styles.tagline}>{appInfo.tagline}</p>
        <p className={styles.lead}>{appInfo.description}</p>
        <p className={styles.purpose}>{appInfo.purpose}</p>
      </section>

      <section className={styles.section}>
        <h3>What the name means</h3>
        <div className={styles.grid}>
          {nameMeaning.map((item) => (
            <div className={styles.card} key={item.part}>
              <h4 className={styles.accent}>{item.part}</h4>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h3>Who built it</h3>
        <div className={styles.card}>
          <h4>{author.name}</h4>
          <span className={styles.role}>{author.role}</span>
          <p>{author.bio}</p>
        </div>
      </section>

      <section className={styles.section}>
        <h3>What it is built with</h3>
        <ul className={`${styles.list} ${styles.check}`}>
          {techStack.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className={styles.section}>
        <h3>Features</h3>
        <ul className={`${styles.list} ${styles.star}`}>
          {features.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className={styles.section}>
        <h3>Contact</h3>
        <div className={styles.card}>
          <h4>{contact.name}</h4>
            <ul className={styles.links}>
              <li>
                <span>
                  <FaGithub size={16} /> GitHub
                </span>
                <a href={contact.github} target="_blank" rel="noopener noreferrer">Open profile</a>
              </li>
              <li>
                <span>
                  <MdEmail size={16} /> Email
                </span>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </li>
              <li>
                <span>
                  <FaLinkedin size={16} /> LinkedIn
                </span>
                <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">Open profile</a>
              </li>
            </ul>
        </div>
      </section>
    </article>
  );
}