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
	return trx('cooperatives')
		.insert({
			founder_id: founderId,
			world_id: worldId,
			name: cooperativeName
		});
}

export function updateCooperative({ cooperativeId, 
									isReclaimable,
									trx = knex }) {
	return trx('cooperatives')
		.where({ cooperative_id: cooperativeId })
		.update({ is_reclaimable: isReclaimable });
}

export function updateCooperatives({ founderId, 
									 isReclaimable,
									 trx = knex }) {
	return trx('cooperatives')
		.whereIn('id', 
			trx('found_actions')
				.select('cooperative_id')
				.where({ founder_id: founderId })
		)
		.update({ is_reclaimable: isReclaimable });
}

export function deleteUnreferencedCooperative({ cooperativeId,
												founderId,
												trx = knex }) {
	return trx('cooperatives')
		.where({ 
			id: cooperativeId,
			founder_id: founderId
		})
		.whereNotIn('id', 
			trx('cooperative_states')
				.select('cooperative_id')
		)
		.whereNotIn('id', 
			trx('found_actions')
				.select('cooperative_id')
		)
		.del();
}

// Cooperative states
export function listAllCooperativeStates(trx = knex) {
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

export function findCooperativeStateForUpdate({ cooperativeId, 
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

export function truncateLeaveActions(trx = knex) {
	return trx('leave_actions').truncate();
}

export function hasLeaveAction({ memberId, 
								 trx = knex }) {
	return trx('leave_actions')
		.select(1)
		.where({ member_id: memberId })
		.first();
}

export function insertLeaveAction({ memberId,
								    trx = knex }) {
	return trx('leave_actions')
		.insert({
			member_id: memberId
		});
}

export function deleteLeaveAction({ memberId, 
									trx = knex }) {
	return trx('leave_actions')
		.where({ member_id: memberId })
		.del();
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

export function truncateInviteActions(trx = knex) {
	return trx('invite_actions').truncate();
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

export function insertInviteActions({ inviterId,
									  inviteActions,
									  trx = knex }) {
	return trx('invite_actions')
		.insert(
			inviteActions.map(inviteAction => ({
				inviter_id: inviterId,
				invitee_id: inviteAction.inviteeId
			}))
		);
}

export function deleteInviteActions({ inviterId, 
									  trx = knex }) {
	return trx('invite_actions')
		.where({ inviter_id: inviterId })
		.del();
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

export function truncateJoinActions(trx = knex) {
	return trx('join_actions').truncate();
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

export function insertJoinAction({ applicantId,
								   joinAction,
								   trx = knex }) {
	return trx('join_actions').insert({
			applicant_id: applicantId,
			cooperative_id: joinAction.cooperativeId
		});
}

export function deleteJoinAction({ applicantId, 
								   trx = knex }) {
	return trx('join_actions')
		.where({ applicant_id: applicantId })
		.del();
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

export function truncateFoundActions(trx = knex) {
	return trx('found_actions').truncate();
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

export function deleteFoundAction({ founderId, 
									trx = knex }) {
	return trx('found_actions')
		.where({ founder_id: founderId })
		.del();
}

// Memberships
export function countMemberships({ cooperativeId, 
								   trx = knex }) {
  return trx('memberships')
		.where({ cooperative_id: cooperativeId })
		.count({ nMembers: 'member_id' })
		.first();
}

export function insertMembership({ memberId,
								   cooperativeId,
								   trx = knex }) {
	return trx('memberships').insert({
			member_id: memberId,
			cooperative_id: cooperativeId
		});
}

export function deleteMembership({ memberId, 
								   trx = knex }) {
	return trx('memberships')
		.where({ member_id: memberId })
		.del();
}