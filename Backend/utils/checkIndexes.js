// Keeps known legacy indexes from older versions of the Job Portal from
// breaking registration. In particular, an old unique index on
// users.phoneNumber (or users.phone) makes MongoDB reject the second user
// because the field is no longer part of the registration model.
export const warnAboutStaleIndexes = async (models) => {
  for (const Model of models) {
    try {
      const indexes = await Model.collection.listIndexes().toArray();

      // The current User schema uses `phone` as a normal, non-unique field
      // and the registration form does not use `phoneNumber`. Remove only
      // the known legacy UNIQUE indexes; do not touch unrelated indexes.
      if (Model.modelName === "User") {
        for (const index of indexes) {
          const keyNames = Object.keys(index.key || {});
          const isLegacyPhoneIndex =
            index.unique === true &&
            keyNames.length === 1 &&
            (keyNames[0] === "phoneNumber" || keyNames[0] === "phone");

          if (isLegacyPhoneIndex && index.name !== "_id_") {
            await Model.collection.dropIndex(index.name);
            console.log(
              `[index fix] Removed legacy unique index "${index.name}" from users. ` +
                "The current User schema does not require a unique phone number."
            );
          }
        }
      }

      // Still report any other indexes that are not represented by the
      // current Mongoose schema. These are not removed automatically.
      const { toDrop } = await Model.diffIndexes();
      toDrop.forEach((indexName) => {
        console.warn(
          `[index warning] "${Model.collection.name}" has index "${indexName}" ` +
            "that is not in the current schema. If this index is intentionally " +
            "needed, keep it; otherwise remove it manually in MongoDB Compass."
        );
      });
    } catch (err) {
      // Diagnostic only - never block server startup.
      console.warn("[index check] Could not inspect indexes:", err.message);
    }
  }
};
