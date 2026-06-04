import request from '@/utils/request'

export function generateReport(params) {
  return request({
    url: '/assessment/generate',
    method: 'post',
    params
  })
}

export function getReportList(params) {
  return request({
    url: '/assessment/list',
    method: 'get',
    params
  })
}

export function getReportDetail(id) {
  return request({
    url: `/assessment/${id}`,
    method: 'get'
  })
}

export function getUserProgress(userId) {
  return request({
    url: `/assessment/progress/${userId}`,
    method: 'get'
  })
}

export function deleteReport(id) {
  return request({
    url: `/assessment/${id}`,
    method: 'delete'
  })
}
