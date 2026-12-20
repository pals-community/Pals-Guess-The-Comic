import { Icon } from "./icon";

export const CrossIcon = ({ size = 20, color = "var(--ff-red-hi)" }) => {
  return <Icon size={size} style={`color:${color}`} d={["M18 6 6 18", "m6 6 12 12"]} />;
};
