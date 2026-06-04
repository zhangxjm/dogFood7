import request from '@/utils/request'

export function addHealthData(data) {
  return request({
    url: '/health',
    method: 'post',
    data
  })
}

export function getHealthData(params) {
  return request({
    url: '/health/list',
    method: 'get',
    params
  })
}

export function getLatestHealthData(userId) {
  return request({
    url: `/health/latest/${userId}`,
    method: 'get'
  })
}

export function deleteHealthData(id) {
  return request({
    url: `/health/${id}`,
    method: 'delete'
  })
}
