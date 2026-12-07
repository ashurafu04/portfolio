import styles from "./ProjectCardStyles.module.css";

const logoClasses = {
  square: styles.logoSquare,
  circle: styles.logoCircle,
  prism: styles.logoPrism,
  dxc: styles.logoDxc,
  sgg: styles.logoSgg,
};

function ProjectCard({
  id,
  src,
  alt,
  width,
  height,
  h3,
  subtitle,
  role,
  period,
  description,
  logoType = "square",
}) {
  return (
    <article id={id} className={styles.card} aria-labelledby={`${id}-title`}>
      <div className={styles.imageContainer}>
        <img
          className={`${styles.logo} ${logoClasses[logoType] || styles.logoSquare}`}
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
        />
      </div>
      <h3 id={`${id}-title`}><a className={styles.permalink} href={`#${id}`}>{h3}</a></h3>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      <p className={styles.engagement}>
        <span className={styles.role}>{role}</span>
        <span className={styles.period}>
          <span className={styles.separator} aria-hidden="true">·</span>
          {period}
        </span>
      </p>
      {description && <p className={styles.description}>{description}</p>}
    </article>
  );
}

export default ProjectCard;
