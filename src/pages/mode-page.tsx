import { ultraStyles } from "ultra-light-js";
import { ModeCard } from "../components/mode-card";

const styles = ultraStyles(`
  
  .root {
    display: flex;
    flex-direction: column;
    gap: 14px;
    width: 100%;
  }

`);

export function ModePage() {

  return (
    
    <div className={["mode-screen", styles.root]}>

      <ModeCard
        name="Custom hints"
        desc="Upload your own cropped images and pick the secret comic."
        href="/custom"
      />

      <ModeCard
        name="Guess the cover"
        desc="A random DC or Marvel cover from a year you choose, revealed piece by piece."
        href="/cover"
      />

    </div>

  );
  
}
