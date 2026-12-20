import { ultraStyles } from "ultra-light-js";
import { Button } from "../button/button";

const styles = ultraStyles(`
  .status {
    margin: 0;
    text-align: center;
    color: #fff;
    font-size: .95rem;
  }
  .error {
    margin: 0;
    text-align: center;
    color: var(--ff-red-hi);
  }
`);

export const CoverLoading = ({ year }: { year: number }) => {
  return <p className={styles.status}>{`Picking a random cover from ${year}...`}</p>;
};

export const CoverError = ({
  message,
  onRetry,
  onBack,
}: {
  message: string;
  onRetry: () => void;
  onBack: () => void;
}) => {
  return (
    <>
      <p className={styles.error}>{message}</p>
      <Button label="Try again" onClick={onRetry} />
      <Button label="Back" onClick={onBack} />
    </>
  );
};
