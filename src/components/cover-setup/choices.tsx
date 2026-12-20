import { ultraState, ultraStyles } from "ultra-light-js";
import { ChoiceButton, type IChoice } from "./choice-button";

const styles = ultraStyles(`
  .choices {
    display: flex;
    gap: 8px;
  }
`);

interface IChoicesProps {
  label: string;
  options: IChoice[];
  selected: string;
  onChoose: (value: string) => void;
}

export function Choices({ 
  label, 
  options, 
  selected, 
  onChoose 
}: IChoicesProps) {
  
  const [getSelected, setSelected] = ultraState(selected);
  
  const pick = (value: string) => {
    setSelected(value);
    onChoose(value);
  };

  return (
    <div role="group" aria-label={label} className={styles.choices}>

      {options.map((option) => {
        return (
          <ChoiceButton
            option={option}
            selected={getSelected}
            onPick={pick}
          />
        );
      })}
      
    </div>
  );
}
