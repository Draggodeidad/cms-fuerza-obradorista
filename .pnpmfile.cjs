module.exports = {
  hooks: {
    readPackage(pkg) {
      if (pkg.name === 'better-auth' && pkg.version === '1.7.28') {
        delete pkg.peerDependencies?.['drizzle-kit'];
        delete pkg.peerDependenciesMeta?.['drizzle-kit'];
      }
      return pkg;
    },
  },
};
