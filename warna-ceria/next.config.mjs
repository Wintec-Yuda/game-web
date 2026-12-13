/** BASE_PATH diisi oleh ../build.mjs saat game disatukan dengan menu. */
export default {
  output: "export",
  basePath: process.env.BASE_PATH || "",
  trailingSlash: true,
};
