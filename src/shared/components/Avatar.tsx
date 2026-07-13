import { Box } from "@chakra-ui/react";

const PALETTE = [
  "#E53E3E", "#DD6B20", "#D69E2E", "#38A169", "#319795",
  "#3182CE", "#5A67D8", "#805AD5", "#D53F8C", "#CBD5E0",
];

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

function getColor(name: string): string {
  const idx = hashString(name) % PALETTE.length;
  return PALETTE[idx];
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

type AvatarProps = {
  name: string;
  logoUrl?: string | null;
  size?: number;
};

export function Avatar({ name, logoUrl, size = 40 }: AvatarProps) {
  if (logoUrl) {
    return (
      <Box
        borderRadius="full"
        overflow="hidden"
        width={`${size}px`}
        height={`${size}px`}
        flexShrink={0}
      >
        <img
          src={logoUrl}
          alt={name}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Box>
    );
  }

  const bg = getColor(name);
  return (
    <Box
      borderRadius="full"
      width={`${size}px`}
      height={`${size}px`}
      flexShrink={0}
      bg={bg}
      color="white"
      display="flex"
      alignItems="center"
      justifyContent="center"
      fontSize={`${Math.round(size * 0.38)}px`}
      fontWeight="bold"
      lineHeight="1"
    >
      {getInitials(name)}
    </Box>
  );
}
