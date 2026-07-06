const memory = require('./memoryStore');
const Project = require('../models/Project');
const Skill = require('../models/Skill');
const Message = require('../models/Message');

let usingMongo = false;

/** Call once at startup with the result of connectDB(). */
function configure(isMongoConnected) {
  usingMongo = Boolean(isMongoConnected);
}

/** Wraps a Mongoose model with the same shape as the in-memory collections. */
function mongoAdapter(Model) {
  return {
    async list(filter = {}) {
      return Model.find(filter).sort({ order: 1, createdAt: 1 }).lean();
    },
    async get(id) {
      return Model.findById(id).lean().catch(() => null);
    },
    async getBySlug(slug) {
      return Model.findOne({ slug }).lean();
    },
    async create(data) {
      const doc = await Model.create(data);
      return doc.toObject();
    },
    async update(id, data) {
      return Model.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
    },
    async remove(id) {
      const res = await Model.findByIdAndDelete(id);
      return Boolean(res);
    },
  };
}

function projects() {
  return usingMongo ? mongoAdapter(Project) : memory.projects;
}
function skills() {
  return usingMongo ? mongoAdapter(Skill) : memory.skills;
}
function messages() {
  return usingMongo ? mongoAdapter(Message) : memory.messages;
}

function backendInUse() {
  return usingMongo ? 'mongodb' : 'in-memory';
}

module.exports = { configure, projects, skills, messages, backendInUse };
