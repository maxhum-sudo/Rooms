export const BUBBLE_SIZE = 56;
export const SELF_BUBBLE_SIZE = 64;
export const NODE_WIDTH = 96;
export const LABEL_GAP = 6;
export const LABEL_BLOCK_HEIGHT = 34;
export const BUBBLE_HANDLE_ID = "bubble";

export function getBubbleRadius(isSelf?: boolean): number {
  return (isSelf ? SELF_BUBBLE_SIZE : BUBBLE_SIZE) / 2;
}

export function getNodeDimensions(isSelf?: boolean) {
  const bubbleSize = isSelf ? SELF_BUBBLE_SIZE : BUBBLE_SIZE;
  return {
    width: NODE_WIDTH,
    height: bubbleSize + LABEL_GAP + LABEL_BLOCK_HEIGHT,
    bubbleSize,
  };
}

export function getBubbleCenter(position: { x: number; y: number }, isSelf?: boolean) {
  const { width, bubbleSize } = getNodeDimensions(isSelf);
  return {
    x: position.x + width / 2,
    y: position.y + bubbleSize / 2,
  };
}

export function getBubbleAnchor(
  position: { x: number; y: number },
  isSelf: boolean | undefined,
  side: "top" | "bottom"
) {
  const { width, bubbleSize } = getNodeDimensions(isSelf);
  return {
    x: position.x + width / 2,
    y: side === "top" ? position.y : position.y + bubbleSize,
  };
}
