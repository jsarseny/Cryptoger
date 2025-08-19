export default function createClassName(...parts: (string | false | undefined)[]) {
  return parts.filter(Boolean).join(" ");
};
