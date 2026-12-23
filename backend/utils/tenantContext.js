import { AsyncLocalStorage } from 'async_hooks';
import mongoose from 'mongoose';

export const tenantContext = new AsyncLocalStorage();

const QUERY_HOOKS = [
  'find',
  'findOne',
  'countDocuments',
  'findOneAndUpdate',
  'findOneAndDelete',
  'updateOne',
  'deleteOne',
];

export function registerTenantPlugin() {
  mongoose.plugin((schema) => {
    // Skip User model
    if (schema.path('email') && schema.path('passwordHash')) return;

    if (!schema.path('owner')) {
      schema.add({
        owner: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          index: true,
        },
      });
    }

    for (const hook of QUERY_HOOKS) {
      schema.pre(hook, function () {
        const store = tenantContext.getStore();
        if (store?.userId) {
          this.where({ owner: store.userId });
        }
      });
    }

    schema.pre('save', function () {
      const store = tenantContext.getStore();
      if (store?.userId && !this.owner) {
        this.owner = store.userId;
      }
    });
  });
}

registerTenantPlugin();
