// Utils
import knex from '#utils/db.js';

//===============================================================================================//

// Characters
export function findCharacter({ userId,
								worldId,
								trx = knex }) {
	return trx('characters')
		.select({ id: 'id' })
		.where({
			user_id: userId,
			world_id: worldId
		})
		.first();
}

export function findCharacterByName({ worldId,
									  firstName,
									  lastName,
									  trx = knex }) {
	return trx('characters as c')
		.select({ 
			id: 'c.id',
			firstName: 'c.first_name',
			lastName: 'c.last_name',
			username: 'u.name'
		})
		.innerJoin('users as u', 'c.user_id', 'u.id')
		.where({ 'c.world_id': worldId })
		.whereRaw('LOWER(c.first_name) = LOWER(?)', [firstName])
		.whereRaw('LOWER(c.last_name) = LOWER(?)', [lastName])
		.first();
}

// Cooperatives
export function findCooperative({ cooperativeId,
								  trx = knex }) {
	return trx('cooperatives')
		.select({ founderId: 'founder_id' })
		.where({ cooperative_id: cooperativeId })
		.first();
}

export function findCooperativeByName({ worldId,
										cooperativeName,
										trx = knex }) {
	return trx('cooperatives')
		.select({ 
			id: 'id',
			name: 'name'
		})
		.where({ world_id: worldId })
		.whereRaw('LOWER(name) = LOWER(?)', [cooperativeName])
		.first();
}

export function findCooperativeByMember({ memberId,
										  trx = knex }) {
	return trx('memberships as m')
		.select({ capacity: 'cs.capacity' })
		.innerJoin('cooperative_states as cs', 'm.cooperative_id', 'cs.cooperative_id')
		.where({ 'm.member_id': memberId })
		.first();
}

export function insertCooperative({ founderId,
									worldId,
								    cooperativeName,
								    trx = knex }) {
	return trx('cooperatives').insert({
			founder_id: founderId,
			world_id: worldId,
			name: cooperativeName
		});
}

export function deleteUnreferencedCooperative({ cooperativeId,
												founderId,
												trx = knex }) {
	return trx('cooperatives')
		.where({ 
			id: cooperativeId,
			founder_id: founderId
		})
		.whereNotIn('id', function () {
			this.select('cooperative_id')
				.from('cooperative_states');
		})
		.whereNotIn('id', function () {
			this.select('cooperative_id')
				.from('found_actions');
		})
		.del();
}

// Cooperative states
export function listCooperativeStates(trx = knex) {
	  return trx('cooperative_states as cs')
		.select({
			cooperativeId: 'cs.cooperative_id',
			isOpen: 'cs.is_open'
		})
		.select(
			trx.raw('cs.capacity - COUNT(m.member_id) AS availablePlaces')
		)
		.leftJoin('memberships as m', 'm.cooperative_id', 'cs.cooperative_id')
		.groupBy('cs.cooperative_id', 'cs.is_open', 'cs.capacity');
}

export function lockCooperativeState({ cooperativeId, 
									   trx = knex }) {
	return trx('cooperative_states')
		.select({ 
			isOpen: 'is_open',
			capacity: 'capacity' 
		})
		.where({ cooperative_id: cooperativeId })
		.forUpdate()
		.first();
};

export function hasCooperativeState({ cooperativeId, 
									  trx = knex }) {
	return trx('cooperative_states')
		.select(1)
		.where({ cooperative_id: cooperativeId })
		.first();
};

export function insertCooperativeState({ cooperativeId, 
										 isOpen, 
										 capacity,  
										 trx = knex }) {
    return trx('cooperative_states')
        .insert({
            cooperative_id: cooperativeId,
            is_open: isOpen,
            capacity: capacity
        });
}

// Leave actions
export function listAllLeaveActions(trx = knex) {
	return trx('leave_actions')
		.select({ memberId: 'member_id' });
}

export function deleteAllLeaveActions(trx = knex) {
	return trx('leave_actions').del();
}

export function hasLeaveAction({ memberId, 
								 trx = knex }) {
	return trx('leave_actions')
		.select(1)
		.where({ member_id: memberId })
		.first();
}

export function deleteLeaveAction({ memberId, 
									trx = knex }) {
	return trx('leave_actions')
		.where({ member_id: memberId })
		.del();
}

export function insertLeaveAction({ memberId,
								    trx = knex }) {
	return trx('leave_actions').insert({
			member_id: memberId
		});
}

// Invite actions
export function listAllInviteActions(trx = knex) {
	return trx('invite_actions as ia')
		.select({ 
			inviteeId: 'ia.invitee_id',
			cooperativeId: 'm.cooperative_id'
		})
		.innerJoin('memberships as m', 'ia.inviter_id', 'm.member_id')
		.orderBy('cooperativeId');
}

export function deleteAllInviteActions(trx = knex) {
	return trx('invite_actions').del();
}

export function findInviteActions({ inviterId, 
									trx = knex }) {
	return trx('invite_actions as ia')
		.select({ 
			inviteeId: 'ia.invitee_id',
			inviteeFirstName: 'c.first_name',
			inviteeLastName: 'c.last_name',
			inviteeUsername: 'u.name'
		})
		.innerJoin('characters as c', 'ia.invitee_id', 'c.id')
		.innerJoin('users as u', 'c.user_id', 'u.id')
		.where({ 'ia.inviter_id': inviterId })
		.orderBy('inviteeLastName')
		.orderBy('inviteeFirstName');
}

export function deleteInviteActions({ inviterId, 
									  trx = knex }) {
	return trx('invite_actions')
		.where({ inviter_id: inviterId })
		.del();
}

export function insertInviteActions({ inviterId,
									  inviteActions,
									  trx = knex }) {
	return trx('invite_actions').insert(
			inviteActions.map(inviteAction => ({
				inviter_id: inviterId,
				invitee_id: inviteAction.inviteeId
			}))
		);
}

// Join actions
export function listAllChosenJoinActions(trx = knex) {
	return trx('join_actions')
		.select({ 
			applicantId: 'applicant_id',
			cooperativeId: 'cooperative_id'
		})
		.whereNot({ cooperative_id: null })
		.orderBy('cooperativeId');
}

export function listAllRandomJoinActions(trx = knex) {
	return trx('join_actions')
		.select({ applicantId: 'applicant_id' })
		.where({ cooperative_id: null });
}

export function deleteAllJoinActions(trx = knex) {
	return trx('join_actions').del();
}

export function findJoinAction({ applicantId, 
								 trx = knex }) {
	return trx('join_actions as ja')
		.select({ 
			cooperativeId: 'ja.cooperative_id',
			cooperativeName: 'c.name'
		})
		.leftJoin('cooperatives as c', 'ja.cooperative_id', 'c.id') // cooperative_id can be NULL
		.where({ 'ja.applicant_id': applicantId })
		.first();
}

export function deleteJoinAction({ applicantId, 
								   trx = knex }) {
	return trx('join_actions')
		.where({ applicant_id: applicantId })
		.del();
}

export function insertJoinAction({ applicantId,
								   joinAction,
								   trx = knex }) {
	return trx('join_actions').insert({
			applicant_id: applicantId,
			cooperative_id: joinAction.cooperativeId
		});
}

// Found actions
export function listAllFoundActions(trx = knex) {
	return trx('found_actions')
		.select({ 
			founderId: 'founder_id',
			cooperativeId: 'cooperative_id',
			isOpen: 'is_open',
			capacity: 'capacity'
		});
}

export function deleteAllFoundActions(trx = knex) {
	return trx('found_actions').del();
}

export function findFoundAction({ founderId, 
								  trx = knex }) {
	return trx('found_actions as fa')
		.select({ 
			cooperativeId: 'fa.cooperative_id',
			cooperativeName: 'c.name',
			isOpen: 'fa.is_open',
			capacity: 'fa.capacity'
		})
		.innerJoin('cooperatives as c', 'fa.cooperative_id', 'c.id')
		.where({ 'fa.founder_id': founderId })
		.first();
}

export function deleteFoundAction({ founderId, 
									trx = knex }) {
	return trx('found_actions')
		.where({ founder_id: founderId })
		.del();
}

export function insertFoundAction({ founderId,
									foundAction,
									trx = knex }) {
	return trx('found_actions').insert({
			founder_id: founderId,
			cooperative_id: foundAction.cooperativeId,
			is_open: foundAction.isOpen,
			capacity: foundAction.capacity
		});
}

// Memberships
export function deleteMembership({ memberId, 
								   trx = knex }) {
	return trx('memberships')
		.where({ member_id: memberId })
		.del();
}

export function insertMembership({ memberId,
								   cooperativeId,
								   trx = knex }) {
	return trx('memberships').insert({
			member_id: memberId,
			cooperative_id: cooperativeId
		});
}

export function countMemberships({ cooperativeId, 
								   trx = knex }) {
  return trx('memberships')
		.where({ cooperative_id: cooperativeId })
		.count({ nMembers: 'member_id' })
		.first();
}