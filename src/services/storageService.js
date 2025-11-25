// Storage abstraction to make it easy to swap local disk for S3 later
const saveFiles = (files = []) => {
  return files.map((file) => `/uploads/${file.filename}`);
};

module.exports = {
  saveFiles,
};
