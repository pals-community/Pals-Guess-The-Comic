import { Icon } from "./icon";

export const CheckIcon = ({ size = 20, color = "var(--ff-green-hi)" }) => {
  return <Icon size={size} style={`color:${color}`} d={["M20 6 9 17l-5-5"]} />;
};
