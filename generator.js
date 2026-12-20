// Original local fixture. All timings and messages are synthetic.
function generate(id, time) {
  const level = [
    "INFO",
    "INFO",
    "DEBUG",
    "WARN",
    "INFO",
    "ERROR",
    "DEBUG",
    "INFO",
    "WARN",
    "INFO",
    "INFO",
  ][id % 11];
  const service = [
    "cache",
    "edge",
    "orders",
    "worker",
    "queue",
    "billing",
    "search",
  ][id % 7];
  const text = {
    INFO: "completed batch",
    DEBUG: "inspected request",
    WARN: "retry scheduled",
    ERROR: "upstream timeout",
  }[level];
  return {
    level,
    line:
      String(id).padStart(7, "0") +
      "   " +
      new Date(time).toISOString().slice(11, 23) +
      "   " +
      level.padEnd(6) +
      "   " +
      service.padEnd(9) +
      "  " +
      text +
      "   " +
      ((id * 37) % 983) +
      " ms",
  };
}
