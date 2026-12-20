import { Badge } from "../badge";
import { HOST_BADGE } from "../../domain/constants";

export const HostedBy = () => {
  return <Badge {...HOST_BADGE} />;
};
