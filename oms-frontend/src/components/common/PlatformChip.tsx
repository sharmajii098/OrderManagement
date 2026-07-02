import { Chip } from "@mui/material";
import { getPlatformConfig } from "../../config/platforms";

interface PlatformChipProps {
  source: string;
  size?: "small" | "medium";
}

const PlatformChip = ({ source, size = "small" }: PlatformChipProps) => {
  const config = getPlatformConfig(source);
  return (
    <Chip
      label={config.label}
      size={size}
      sx={{
        bgcolor: config.bgColor,
        color: config.color,
        fontWeight: 600,
        border: `1px solid ${config.color}`,
      }}
    />
  );
};

export default PlatformChip;
