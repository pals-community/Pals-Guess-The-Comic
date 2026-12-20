import { ultraStyles } from "ultra-light-js";

const styles = ultraStyles(`
  .logo {
    flex: 0 0 auto;
    width: clamp(80px, 20vw, 116px);
    height: clamp(80px, 20vw, 116px);
    object-fit: contain;
    border-radius: 50%;
    filter: drop-shadow(3px 4px 0 #000);
    animation: logoSpinIn 0.9s cubic-bezier(0.34, 1.3, 0.64, 1) 0.2s backwards, logoWobble 3.6s ease-in-out 1.1s infinite;
  }
`);

export const Logo = () => {
  return <img className={styles.logo} src="/comic-pals-logo.webp" alt="The Comics Pals logo" />;
};
