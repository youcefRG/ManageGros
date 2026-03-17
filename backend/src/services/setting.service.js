const { prisma } = require("../config/database");

const getSettings = async () => {
  const settings = await prisma.setting.findMany();
  return settings.reduce((acc, s) => ({ ...acc, [s.key]: s.value }), {});
};

const updateSettings = async (data) => {
  const ops = Object.entries(data).map(([key, value]) =>
    prisma.setting.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) }
    })
  );
  await Promise.all(ops);
  return getSettings();
};

const resetSettings = async () => {
  await prisma.setting.deleteMany();
  return getSettings();
};

module.exports = { getSettings, updateSettings, resetSettings };
