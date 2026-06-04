import request from '@/utils/request'

export function createPlan(data) {
  return request({
    url: '/plan',
    method: 'post',
    data
  })
}

export function getUserPlans(userId) {
  return request({
    url: `/plan/user/${userId}`,
    method: 'get'
  })
}

export function getPlanDetail(id) {
  return request({
    url: `/plan/${id}`,
    method: 'get'
  })
}

export function updatePlan(data) {
  return request({
    url: '/plan',
    method: 'put',
    data
  })
}

export function updatePlanStatus(id, status) {
  return request({
    url: `/plan/${id}/status`,
    method: 'put',
    params: { status }
  })
}

export function deletePlan(id) {
  return request({
    url: `/plan/${id}`,
    method: 'delete'
  })
}
